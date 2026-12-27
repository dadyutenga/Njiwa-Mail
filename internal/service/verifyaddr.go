package service

import (
	"context"
	"net"

	"github.com/njiwa-tz/mail/internal/verify"
)

// VerifiedAddress is a verification result plus what this environment knows
// about the address (suppressed after a hard bounce or complaint,
// unsubscribed from bulk mail).
type VerifiedAddress struct {
	verify.Check
	Suppressed   bool `json:"suppressed"`
	Unsubscribed bool `json:"unsubscribed"`
}

// MaxVerifyBatch is the most addresses one request may verify.
const MaxVerifyBatch = 100

// VerifyAddresses checks syntax, MX, disposable and role addresses, and the
// environment's suppression and unsubscribe lists. It sends no mail and does
// not connect to the recipient's mail server.
func (s *Service) VerifyAddresses(ctx context.Context, envID string, emails []string) ([]VerifiedAddress, error) {
	if len(emails) == 0 {
		return nil, invalid("emails_required")
	}
	if len(emails) > MaxVerifyBatch {
		return nil, invalid("too_many_addresses")
	}
	if _, err := s.getVerifier(); err != nil {
		return nil, unavailable("verify_setup", err)
	}
	out := make([]VerifiedAddress, 0, len(emails))
	hashes := make([][]byte, 0, len(emails))
	for _, e := range emails {
		r := VerifiedAddress{Check: s.verifier.Verify(ctx, e)}
		out = append(out, r)
		if r.Syntax {
			hashes = append(hashes, s.Box.MAC("recipient", []byte(r.Email)))
		}
	}
	blocked, err := s.blockedRecipients(ctx, envID, hashes)
	if err != nil {
		return nil, err
	}
	hi := 0
	for i := range out {
		if !out[i].Syntax {
			continue
		}
		switch blocked[string(hashes[hi])] {
		case "suppressed":
			out[i].Suppressed = true
			out[i].Reasons = append(out[i].Reasons, "suppressed")
		case "unsubscribed":
			out[i].Unsubscribed = true
		}
		hi++
	}
	return out, nil
}

// getVerifier builds the address verifier once (disposable list, resolver).
func (s *Service) getVerifier() (*verify.Verifier, error) {
	s.verifyOnce.Do(func() {
		var r verify.Resolver = net.DefaultResolver
		if s.Opts.VerifyResolver != nil {
			r = s.Opts.VerifyResolver
		}
		s.verifier, s.verifyErr = verify.New(r, NormalizeEmail, s.Opts.DisposableFile)
	})
	return s.verifier, s.verifyErr
}
