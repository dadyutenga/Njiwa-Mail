package worker

import (
	"context"
	"crypto/x509"
	"fmt"
	"sync"
	"time"

	"github.com/njiwa-tz/mail/internal/mailer"
	"github.com/njiwa-tz/mail/internal/service"
	"github.com/njiwa-tz/mail/internal/transport"
)

// StoredTransport sends with the active delivery profile (or the legacy Mail
// server settings). It is used only when the environment does not set
// SMTP_HOST. A switch or edit of the active profile applies to the next send;
// the decrypted settings are otherwise re-read at most every 30 seconds.
type StoredTransport struct {
	Svc     *service.Service
	Timeout time.Duration

	// RootCAs lets tests trust a private CA; nil uses the system roots.
	RootCAs *x509.CertPool

	mu      sync.Mutex
	checked time.Time
	updated time.Time
	smtp    *mailer.SMTP
	pin     service.TransportPin
	mode    transport.Mode
	// seenPin/seenUpdated are the profile version last loaded, also when it
	// was unusable, so an unusable profile is not re-read on every send.
	seenPin     service.TransportPin
	seenUpdated time.Time
}

func (t *StoredTransport) load(ctx context.Context) (*mailer.SMTP, service.TransportPin) {
	// Before every send: is the active profile still the one loaded (task
	// T3.3)? One indexed query, no secret read, run outside the lock so
	// parallel sends do not queue behind it. A switch or edit then applies
	// to the very next message; otherwise the decrypted settings are reused
	// for up to 30 s. On a database error the cached settings are kept.
	pin, updated, found, verr := t.Svc.ActiveProfileVersion(ctx)
	t.mu.Lock()
	defer t.mu.Unlock()
	unchanged := verr != nil || (pin == t.seenPin && (!found || updated.Equal(t.seenUpdated)))
	if time.Since(t.checked) < 30*time.Second && unchanged {
		return t.smtp, t.pin
	}
	t.checked = time.Now()
	a, err := t.Svc.LoadActiveSMTP(ctx)
	if err != nil {
		return t.smtp, t.pin // keep the last good settings through a database blip
	}
	t.seenPin, t.seenUpdated = a.Pin(), a.Updated
	if !a.OK {
		if t.smtp != nil {
			t.smtp.Close()
		}
		t.smtp, t.pin = nil, service.TransportPin{}
		return nil, t.pin
	}
	if t.smtp == nil || !a.Updated.Equal(t.updated) || a.Pin() != t.pin {
		a.Cfg.Timeout = t.Timeout
		// A managed profile carries the installer's private CA. Only a test that injects its own pool may replace it;
		// overwriting it with nil sent every managed message to the system roots, where that CA is not trusted.
		if t.RootCAs != nil {
			a.Cfg.RootCAs = t.RootCAs
		}
		if t.smtp != nil {
			t.smtp.Close()
		}
		t.smtp, t.updated, t.pin = mailer.NewSMTP(a.Cfg), a.Updated, a.Pin()
	}
	t.mode = transport.Mode(a.Mode)
	return t.smtp, t.pin
}

func (t *StoredTransport) Ready(ctx context.Context) bool {
	s, _ := t.load(ctx)
	return s != nil
}

func (t *StoredTransport) Mode() transport.Mode {
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.mode == "" {
		return transport.ExistingSMTP
	}
	return t.mode
}

func (t *StoredTransport) Check(ctx context.Context) (transport.Capability, error) {
	s, _ := t.load(ctx)
	if s == nil {
		return transport.Capability{}, fmt.Errorf("smtp_not_configured")
	}
	return transport.Capability{}, s.Check(ctx)
}

func (t *StoredTransport) Submit(ctx context.Context, sub transport.Submission) transport.Receipt {
	r, _ := t.SubmitPinned(ctx, sub)
	return r
}

func (t *StoredTransport) SubmitPinned(ctx context.Context, sub transport.Submission) (transport.Receipt, service.TransportPin) {
	e := mailer.Envelope{From: sub.EnvelopeFrom, Recipients: sub.Recipients, Raw: sub.RFC5322}
	if len(sub.Recipients) > 0 {
		e.To = sub.Recipients[0]
	}
	r, pin := t.SendPinned(ctx, e)
	return transport.FromMailer(r, time.Now().UTC()), pin
}

func (t *StoredTransport) Send(ctx context.Context, e mailer.Envelope) mailer.Result {
	r, _ := t.SendPinned(ctx, e)
	return r
}

// SendPinned sends and reports the profile revision whose settings were used,
// taken from the same snapshot as the client, so the record cannot name a
// profile that became active only after the attempt started.
func (t *StoredTransport) SendPinned(ctx context.Context, e mailer.Envelope) (mailer.Result, service.TransportPin) {
	s, pin := t.load(ctx)
	if s == nil {
		// Not claimed while unconfigured; reaching here means it was removed mid-batch.
		return mailer.Result{Outcome: mailer.TempFailure, Reason: "smtp_not_configured"}, service.TransportPin{}
	}
	return s.Send(ctx, e), pin
}

// EnvTransport sends with the SMTP settings of the server environment. When
// those are identical to the active profile's, a submission is attributed to
// that profile revision, so live mail counts as evidence about it. With a
// failover host the accepting server is not known, so nothing is attributed.
type EnvTransport struct {
	*transport.ExistingSMTPTransport
	Svc      *service.Service
	Cfg      mailer.SMTPConfig
	Failover bool

	mu      sync.Mutex
	checked time.Time
	pin     service.TransportPin
}

func (t *EnvTransport) SubmitPinned(ctx context.Context, sub transport.Submission) (transport.Receipt, service.TransportPin) {
	pin := t.matching(ctx)
	return t.Submit(ctx, sub), pin
}

// matching is the active profile revision when it holds exactly these
// settings, re-read when the profile changes.
func (t *EnvTransport) matching(ctx context.Context) service.TransportPin {
	if t.Failover {
		return service.TransportPin{}
	}
	current, _, found, err := t.Svc.ActiveProfileVersion(ctx)
	if err != nil || !found {
		return service.TransportPin{}
	}
	t.mu.Lock()
	defer t.mu.Unlock()
	if t.pin == current && time.Since(t.checked) < 30*time.Second {
		return t.pin
	}
	a, err := t.Svc.LoadActiveSMTP(ctx)
	if err != nil || !a.OK || a.Cfg.Host != t.Cfg.Host || a.Cfg.Port != t.Cfg.Port || a.Cfg.Username != t.Cfg.Username ||
		a.Cfg.Password != t.Cfg.Password || a.Cfg.Implicit != t.Cfg.Implicit {
		return service.TransportPin{}
	}
	t.pin, t.checked = a.Pin(), time.Now()
	return t.pin
}
