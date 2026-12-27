package mailer

import (
	"context"
	"crypto/tls"
	"crypto/x509"
	"errors"
	"fmt"
	"net"
	"net/smtp"
	"net/textproto"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Outcome is an honest classification of one submission attempt.
type Outcome int

const (
	// Accepted: the server returned a 2xx reply after end-of-data.
	Accepted Outcome = iota
	// TempFailure: proven NOT accepted; a retry cannot duplicate the message.
	TempFailure
	// PermFailure: proven NOT accepted and will not succeed on retry.
	PermFailure
	// Unknown: the message body was sent but no definitive reply was read.
	// The server may have accepted it. Never retry automatically.
	Unknown
)

func (o Outcome) String() string {
	return [...]string{"accepted", "temp_failure", "perm_failure", "unknown"}[o]
}

type Result struct {
	Outcome Outcome
	Reason  string // safe, stable code
	Reply   string // server reply text on acceptance (queue id etc.)
	// Rejection is set when the server itself answered with a 4xx or 5xx.
	Rejection *Rejection
}

type Envelope struct {
	From, To   string
	Recipients []string // To, Cc and Bcc. Empty means To alone.
	Raw        []byte
}

// Transport submits a message. Implementations must classify honestly.
type Transport interface {
	Send(ctx context.Context, e Envelope) Result
}

type SMTPConfig struct {
	Host     string
	Port     int
	Username string
	Password string
	Implicit bool
	HeloName string
	Timeout  time.Duration
	// ConnectTimeout bounds dial, greeting, TLS and AUTH. Zero means Timeout,
	// capped at 10s when Timeout is longer, so a hung primary fails over
	// without waiting out the full submission timeout.
	ConnectTimeout time.Duration
	// PoolSize is the maximum idle authenticated connections kept for reuse.
	// Zero uses 8. Negative disables pooling.
	PoolSize int
	// IdleTimeout discards a pooled connection that has sat unused this long.
	// Zero uses 30s.
	IdleTimeout time.Duration
	// RootCAs lets tests trust a private CA. Verification is always on; there
	// is deliberately no option to skip it.
	RootCAs *x509.CertPool
	// ServerName is the name the server certificate must carry, when it
	// differs from Host (a managed MTA reached on a private address).
	ServerName string
	// ClientCert authenticates this client with mutual TLS (managed MTA
	// submission). With a client certificate and no Username, no AUTH is sent.
	ClientCert *tls.Certificate
}

type idleSMTP struct {
	cl   *smtp.Client
	conn net.Conn
	exp  time.Time
}

type SMTP struct {
	cfg  SMTPConfig
	next *SMTP

	poolMu sync.Mutex
	idle   []idleSMTP
	closed bool
}

func NewSMTP(cfg SMTPConfig) *SMTP {
	if cfg.Timeout <= 0 {
		cfg.Timeout = 40 * time.Second
	}
	if cfg.ConnectTimeout <= 0 {
		cfg.ConnectTimeout = 10 * time.Second
		if cfg.Timeout < cfg.ConnectTimeout {
			cfg.ConnectTimeout = cfg.Timeout
		}
	}
	if cfg.HeloName == "" {
		cfg.HeloName = "localhost"
	}
	if cfg.PoolSize == 0 {
		cfg.PoolSize = 8
	}
	if cfg.IdleTimeout <= 0 {
		cfg.IdleTimeout = 30 * time.Second
	}
	return &SMTP{cfg: cfg}
}

// Close discards pooled connections. Safe to call more than once.
func (s *SMTP) Close() {
	if s == nil {
		return
	}
	s.poolMu.Lock()
	s.closed = true
	idle := s.idle
	s.idle = nil
	s.poolMu.Unlock()
	for _, c := range idle {
		c.cl.Close()
	}
	if s.next != nil {
		s.next.Close()
	}
}

func (s *SMTP) tlsConfig() *tls.Config {
	name := s.cfg.Host
	if s.cfg.ServerName != "" {
		name = s.cfg.ServerName
	}
	c := &tls.Config{ServerName: name, MinVersion: tls.VersionTLS12, RootCAs: s.cfg.RootCAs}
	if s.cfg.ClientCert != nil {
		c.Certificates = []tls.Certificate{*s.cfg.ClientCert}
	}
	return c
}

func isTimeout(err error) bool {
	var ne net.Error
	return errors.As(err, &ne) && ne.Timeout()
}

// classifyPre classifies a failure that happened BEFORE any message body was
// transmitted: the message cannot have been accepted.
func classifyPre(err error, stage string) (res Result) {
	var te *textproto.Error
	defer func() {
		if errors.As(err, &te) {
			res.Rejection = classifyRejection(te, stage)
		}
	}()
	if errors.As(err, &te) {
		code := strconv.Itoa(te.Code)
		switch {
		case te.Code >= 400 && te.Code < 500:
			return Result{Outcome: TempFailure, Reason: "smtp_" + code}
		case stage == "auth":
			return Result{Outcome: PermFailure, Reason: "smtp_auth_failed"}
		default:
			return Result{Outcome: PermFailure, Reason: "smtp_" + code}
		}
	}
	var ce *tls.CertificateVerificationError
	var ua x509.UnknownAuthorityError
	var hn x509.HostnameError
	var ci x509.CertificateInvalidError
	if errors.As(err, &ce) || errors.As(err, &ua) || errors.As(err, &hn) || errors.As(err, &ci) {
		return Result{Outcome: PermFailure, Reason: "smtp_tls_verification_failed"}
	}
	if stage == "tls" {
		return Result{Outcome: TempFailure, Reason: "smtp_tls_handshake_failed"}
	}
	if isTimeout(err) {
		return Result{Outcome: TempFailure, Reason: "smtp_timeout"}
	}
	if stage == "connect" {
		return Result{Outcome: TempFailure, Reason: "smtp_connect_failed"}
	}
	return Result{Outcome: TempFailure, Reason: "smtp_io_error"}
}

func (s *SMTP) dial(ctx context.Context) (*smtp.Client, net.Conn, *Result) {
	d := net.Dialer{Timeout: s.cfg.ConnectTimeout, Control: refuseForbidden}
	addr := net.JoinHostPort(s.cfg.Host, strconv.Itoa(s.cfg.Port))
	conn, err := d.DialContext(ctx, "tcp", addr)
	if err != nil {
		if errors.Is(err, errForbiddenTarget) {
			return nil, nil, &Result{Outcome: PermFailure, Reason: "smtp_host_forbidden"}
		}
		r := classifyPre(err, "connect")
		return nil, nil, &r
	}
	dl := time.Now().Add(s.cfg.ConnectTimeout)
	if cd, ok := ctx.Deadline(); ok && cd.Before(dl) {
		dl = cd
	}
	conn.SetDeadline(dl)
	var c net.Conn = conn
	if s.cfg.Implicit {
		tc := tls.Client(conn, s.tlsConfig())
		if err := tc.HandshakeContext(ctx); err != nil {
			conn.Close()
			r := classifyPre(err, "tls")
			return nil, nil, &r
		}
		c = tc
	}
	cl, err := smtp.NewClient(c, s.cfg.Host)
	if err != nil {
		conn.Close()
		r := classifyPre(err, "greeting")
		return nil, nil, &r
	}
	if err := cl.Hello(s.cfg.HeloName); err != nil {
		cl.Close()
		r := classifyPre(err, "ehlo")
		return nil, nil, &r
	}
	if !s.cfg.Implicit {
		if ok, _ := cl.Extension("STARTTLS"); !ok {
			cl.Close()
			return nil, nil, &Result{Outcome: PermFailure, Reason: "smtp_starttls_unsupported"}
		}
		if err := cl.StartTLS(s.tlsConfig()); err != nil {
			cl.Close()
			r := classifyPre(err, "tls")
			return nil, nil, &r
		}
	}
	if s.cfg.Username != "" {
		if err := cl.Auth(smtp.PlainAuth("", s.cfg.Username, s.cfg.Password, s.cfg.Host)); err != nil {
			cl.Close()
			r := classifyPre(err, "auth")
			return nil, nil, &r
		}
	}
	return cl, conn, nil
}

// Check connects, negotiates verified TLS and authenticates without sending mail.
func (s *SMTP) Check(ctx context.Context) error {
	cl, _, r := s.dial(ctx)
	if r != nil {
		return fmt.Errorf("smtp check failed: %s", r.Reason)
	}
	defer cl.Close()
	return cl.Quit()
}

// Failover is tried only when this host provably did not accept the message.
func (s *SMTP) Send(ctx context.Context, e Envelope) Result {
	r := s.submit(ctx, e)
	if s.next != nil && r.Outcome == TempFailure {
		return s.next.Send(ctx, e)
	}
	return r
}

// SetFailover sets the next SMTP host. A temporary failure before acceptance
// is tried there. A message that may already have been accepted is not.
func (s *SMTP) SetFailover(next *SMTP) { s.next = next }

func (s *SMTP) deadline(ctx context.Context, conn net.Conn, d time.Duration) {
	dl := time.Now().Add(d)
	if cd, ok := ctx.Deadline(); ok && cd.Before(dl) {
		dl = cd
	}
	conn.SetDeadline(dl)
}

func (s *SMTP) takeIdle() (idleSMTP, bool) {
	if s.cfg.PoolSize < 0 {
		return idleSMTP{}, false
	}
	s.poolMu.Lock()
	defer s.poolMu.Unlock()
	if s.closed {
		return idleSMTP{}, false
	}
	now := time.Now()
	for len(s.idle) > 0 {
		n := len(s.idle) - 1
		c := s.idle[n]
		s.idle = s.idle[:n]
		if now.Before(c.exp) {
			return c, true
		}
		c.cl.Close()
	}
	return idleSMTP{}, false
}

func (s *SMTP) release(cl *smtp.Client, conn net.Conn, reuse bool) {
	if cl == nil {
		return
	}
	if !reuse || s.cfg.PoolSize < 0 {
		cl.Close()
		return
	}
	if err := cl.Reset(); err != nil {
		cl.Close()
		return
	}
	s.poolMu.Lock()
	defer s.poolMu.Unlock()
	if s.closed || len(s.idle) >= s.cfg.PoolSize {
		cl.Close()
		return
	}
	s.idle = append(s.idle, idleSMTP{cl: cl, conn: conn, exp: time.Now().Add(s.cfg.IdleTimeout)})
}

func (s *SMTP) acquire(ctx context.Context) (*smtp.Client, net.Conn, *Result) {
	if c, ok := s.takeIdle(); ok {
		// A silent idle socket must fail quickly so a fresh dial still has
		// most of the send window.
		probe := 2 * time.Second
		if s.cfg.ConnectTimeout > 0 && s.cfg.ConnectTimeout < probe {
			probe = s.cfg.ConnectTimeout
		}
		s.deadline(ctx, c.conn, probe)
		if err := c.cl.Noop(); err != nil {
			c.cl.Close()
		} else {
			return c.cl, c.conn, nil
		}
	}
	return s.dial(ctx)
}

func (s *SMTP) submit(ctx context.Context, e Envelope) Result {
	cl, conn, r := s.acquire(ctx)
	if r != nil {
		return *r
	}
	reuse := false
	defer func() { s.release(cl, conn, reuse) }()
	s.deadline(ctx, conn, s.cfg.Timeout)

	if err := cl.Mail(e.From); err != nil {
		reuse = smtpReply(err)
		return classifyPre(err, "mail")
	}
	rcpts := e.Recipients
	if len(rcpts) == 0 {
		rcpts = []string{e.To}
	}
	for _, rcpt := range rcpts {
		if err := cl.Rcpt(rcpt); err != nil {
			reuse = smtpReply(err)
			return classifyPre(err, "rcpt")
		}
	}

	// DATA command. A failure here means no body has been sent yet.
	t := cl.Text
	id, err := t.Cmd("DATA")
	if err != nil {
		reuse = smtpReply(err)
		return classifyPre(err, "data")
	}
	t.StartResponse(id)
	_, _, err = t.ReadResponse(354)
	t.EndResponse(id)
	if err != nil {
		reuse = smtpReply(err)
		return classifyPre(err, "data")
	}

	// From here the server may accept the message. Anything that is not a
	// definitive SMTP reply is Unknown.
	w := t.DotWriter()
	if _, err := w.Write(e.Raw); err != nil {
		return Result{Outcome: Unknown, Reason: "smtp_write_failed"}
	}
	if err := w.Close(); err != nil {
		return Result{Outcome: Unknown, Reason: "smtp_write_failed"}
	}
	id = t.Next()
	t.StartRequest(id) // the body was written via DotWriter; close out this pipeline slot's request half
	t.EndRequest(id)
	t.StartResponse(id)
	code, msg, err := t.ReadResponse(2)
	t.EndResponse(id)
	if err != nil {
		var te *textproto.Error
		if errors.As(err, &te) {
			reuse = true // the server answered; the session is still usable after RSET
			switch {
			case te.Code >= 400 && te.Code < 500:
				return Result{Outcome: TempFailure, Reason: "smtp_" + strconv.Itoa(te.Code), Rejection: classifyRejection(te, "data")}
			case te.Code >= 500:
				return Result{Outcome: PermFailure, Reason: "smtp_" + strconv.Itoa(te.Code), Rejection: classifyRejection(te, "data")}
			}
		}
		return Result{Outcome: Unknown, Reason: "smtp_ack_lost"}
	}
	reply := strings.TrimSpace(strings.Join(strings.Fields(msg), " "))
	if len(reply) > 200 {
		reply = reply[:200]
	}
	reuse = true
	return Result{Outcome: Accepted, Reason: "smtp_" + strconv.Itoa(code), Reply: reply}
}

func smtpReply(err error) bool {
	var te *textproto.Error
	return errors.As(err, &te)
}
