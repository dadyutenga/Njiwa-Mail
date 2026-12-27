package inbound

import (
	"bufio"
	"bytes"
	"context"
	"crypto/sha256"
	"crypto/tls"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/mail"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/njiwa-tz/mail/internal/service"
)

// IMAPConfig is the catch-all mailbox used when Mailcow cannot relay into the SMTP listener.
type IMAPConfig struct {
	Host, Username, Password, Mailbox string
	Port                              int
	MaxBytes                          int
}

// PollLoop fetches unseen mail once a minute until ctx is cancelled.
func PollLoop(ctx context.Context, cfg IMAPConfig, svc *service.Service) {
	t := time.NewTicker(time.Minute)
	defer t.Stop()
	for {
		n, err := PollOnce(ctx, cfg, svc)
		if err != nil && ctx.Err() == nil {
			slog.Error("imap poll failed", "err", err)
		} else if n > 0 {
			slog.Info("imap poll stored", "messages", n)
		}
		select {
		case <-ctx.Done():
			return
		case <-t.C:
		}
	}
}

// PollOnce copies unseen messages into the inbound spool and marks them seen.
func PollOnce(ctx context.Context, cfg IMAPConfig, svc *service.Service) (int, error) {
	if cfg.Port == 0 {
		cfg.Port = 993
	}
	if cfg.Mailbox == "" {
		cfg.Mailbox = "INBOX"
	}
	d := tls.Dialer{Config: &tls.Config{ServerName: cfg.Host, MinVersion: tls.VersionTLS12}}
	conn, err := d.DialContext(ctx, "tcp", net.JoinHostPort(cfg.Host, strconv.Itoa(cfg.Port)))
	if err != nil {
		return 0, err
	}
	defer conn.Close()
	_ = conn.SetDeadline(time.Now().Add(2 * time.Minute))
	if cfg.MaxBytes <= 0 {
		cfg.MaxBytes = DefaultMaxBytes
	}
	c := &imapConn{r: bufio.NewReader(conn), w: conn, conn: conn, max: cfg.MaxBytes}
	if _, err := c.read(); err != nil { // greeting
		return 0, err
	}
	if err := c.cmd(fmt.Sprintf("LOGIN %s %s", imapQuote(cfg.Username), imapQuote(cfg.Password))); err != nil {
		return 0, err
	}
	selected, err := c.cmdLines("SELECT " + imapQuote(cfg.Mailbox))
	if err != nil {
		return 0, err
	}
	validity := imapUIDValidity(selected)
	if validity == "" {
		return 0, fmt.Errorf("imap UIDVALIDITY missing")
	}
	lines, err := c.cmdLines("UID SEARCH UNSEEN")
	if err != nil {
		return 0, err
	}
	var uids []string
	for _, line := range lines {
		if strings.HasPrefix(line, "* SEARCH") {
			uids = strings.Fields(strings.TrimPrefix(line, "* SEARCH"))
		}
	}
	stored := 0
	for _, uid := range uids {
		c.refresh()
		if n, err := c.size(uid); err == nil && cfg.MaxBytes > 0 && n > cfg.MaxBytes {
			slog.Error("imap message exceeds size limit", "uid", uid, "bytes", n, "max", cfg.MaxBytes)
			continue
		}
		raw, err := c.fetch(uid)
		if err != nil {
			slog.Error("imap fetch failed", "uid", uid, "err", err)
			if strings.Contains(err.Error(), "exceeds") {
				continue
			}
			return stored, err
		}
		if err := spoolRaw(svc, cfg, validity, uid, raw); err != nil {
			slog.Error("imap spool failed", "uid", uid, "err", err)
			continue
		}
		c.refresh()
		if err := c.cmd("UID STORE " + uid + ` +FLAGS (\Seen)`); err != nil {
			return stored, err
		}
		stored++
	}
	_ = c.cmd("LOGOUT")
	return stored, nil
}

func spoolRaw(svc *service.Service, cfg IMAPConfig, validity, uid string, raw []byte) error {
	msg, err := mail.ReadMessage(bytes.NewReader(raw))
	if err != nil {
		return err
	}
	from := firstAddr(msg.Header.Get("From"))
	var to []string
	for _, h := range []string{"To", "Cc", "Delivered-To"} {
		if addr := firstAddr(msg.Header.Get(h)); addr != "" {
			to = append(to, addr)
		}
	}
	if from == "" || len(to) == 0 {
		return fmt.Errorf("imap message has no envelope")
	}
	id := imapSpoolID(cfg.Host, cfg.Mailbox, validity, uid)
	if exists, err := svc.SpoolExists(context.Background(), id); err != nil {
		return err
	} else if exists {
		return nil
	}
	dir := filepath.Dir(svc.SpoolFile(id))
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return err
	}
	path := svc.SpoolFile(id)
	if err := writeSynced(path, raw); err != nil {
		// A crash can leave the deterministic temp file behind. The spool row
		// was not recorded, so remove that leftover and write again.
		if _, statErr := os.Stat(path + ".tmp"); statErr == nil {
			if exists, existsErr := svc.SpoolExists(context.Background(), id); existsErr != nil {
				return existsErr
			} else if exists {
				return nil
			}
			_ = os.Remove(path + ".tmp")
			err = writeSynced(path, raw)
		}
		if err != nil {
			return err
		}
	}
	return svc.Spool(context.Background(), id, service.KindInbound, from, to, len(raw))
}

func imapUIDValidity(lines []string) string {
	for _, line := range lines {
		upper := strings.ToUpper(line)
		i := strings.Index(upper, "UIDVALIDITY ")
		if i < 0 {
			continue
		}
		field := strings.TrimRight(strings.Fields(line[i+len("UIDVALIDITY "):])[0], "]")
		if field != "" {
			return field
		}
	}
	return ""
}

func imapSpoolID(host, mailbox, validity, uid string) string {
	sum := sha256.Sum256([]byte("imap\x00" + host + "\x00" + mailbox + "\x00" + validity + "\x00" + uid))
	sum[6] = (sum[6] & 0x0f) | 0x40
	sum[8] = (sum[8] & 0x3f) | 0x80
	return fmt.Sprintf("%x-%x-%x-%x-%x", sum[0:4], sum[4:6], sum[6:8], sum[8:10], sum[10:16])
}

func firstAddr(h string) string {
	if strings.TrimSpace(h) == "" {
		return ""
	}
	addrs, err := mail.ParseAddressList(h)
	if err != nil || len(addrs) == 0 {
		return ""
	}
	return addrs[0].Address
}

type imapConn struct {
	r    *bufio.Reader
	w    io.Writer
	conn net.Conn
	n    int
	max  int
}

func (c *imapConn) refresh() {
	if c.conn != nil {
		_ = c.conn.SetDeadline(time.Now().Add(2 * time.Minute))
	}
}

func (c *imapConn) size(uid string) (int, error) {
	lines, err := c.cmdLines("UID FETCH " + uid + " (RFC822.SIZE)")
	if err != nil {
		return 0, err
	}
	for _, line := range lines {
		i := strings.Index(line, "RFC822.SIZE ")
		if i < 0 {
			continue
		}
		field := strings.TrimRight(strings.Fields(line[i+len("RFC822.SIZE "):])[0], ")")
		n, err := strconv.Atoi(field)
		if err != nil {
			return 0, err
		}
		return n, nil
	}
	return 0, fmt.Errorf("imap size missing")
}

func (c *imapConn) cmd(command string) error {
	_, err := c.cmdLines(command)
	return err
}

func (c *imapConn) cmdLines(command string) ([]string, error) {
	c.n++
	tag := fmt.Sprintf("a%03d", c.n)
	if _, err := fmt.Fprintf(c.w, "%s %s\r\n", tag, command); err != nil {
		return nil, err
	}
	var lines []string
	for {
		line, err := c.read()
		if err != nil {
			return nil, err
		}
		lines = append(lines, line)
		if strings.HasPrefix(line, tag+" ") {
			if strings.Contains(line, " OK") {
				return lines, nil
			}
			return lines, fmt.Errorf("imap: %s", line)
		}
	}
}

func (c *imapConn) read() (string, error) {
	line, err := c.r.ReadString('\n')
	return strings.TrimRight(line, "\r\n"), err
}

func (c *imapConn) fetch(uid string) ([]byte, error) {
	c.n++
	tag := fmt.Sprintf("a%03d", c.n)
	if _, err := fmt.Fprintf(c.w, "%s UID FETCH %s RFC822\r\n", tag, uid); err != nil {
		return nil, err
	}
	var raw []byte
	for {
		line, err := c.read()
		if err != nil {
			return nil, err
		}
		if i := strings.Index(line, "{"); i >= 0 && strings.HasSuffix(line, "}") {
			n, err := strconv.Atoi(line[i+1 : len(line)-1])
			if err != nil {
				return nil, err
			}
			if c.max > 0 && n > c.max {
				if _, err := io.CopyN(io.Discard, c.r, int64(n)); err != nil {
					return nil, err
				}
				return nil, fmt.Errorf("imap message exceeds %d bytes", c.max)
			}
			raw = make([]byte, n)
			if _, err := io.ReadFull(c.r, raw); err != nil {
				return nil, err
			}
			continue
		}
		if strings.HasPrefix(line, tag+" ") {
			if strings.Contains(line, " OK") && raw != nil {
				return raw, nil
			}
			return nil, fmt.Errorf("imap fetch: %s", line)
		}
	}
}

func imapQuote(s string) string {
	return `"` + strings.NewReplacer(`\`, `\\`, `"`, `\"`).Replace(s) + `"`
}
