package test

import (
	"context"
	"strings"
	"testing"

	"github.com/njiwa-tz/mail/internal/secure"
	"github.com/njiwa-tz/mail/internal/service"
)

// TestInboundThreadingScopedToEnvironment verifies that an inbound message
// carrying another project/environment's X-DM-Message-ID or In-Reply-To header
// does not link to that foreign message, while a same-environment reference does.
func TestInboundThreadingScopedToEnvironment(t *testing.T) {
	e := setup(t)
	ctx := context.Background()
	kA := e.provision("thread-a")
	e.provision("thread-b")

	// Send an outbound message in thread-a (sandbox) and obtain its ID.
	msgA := str(e.post(kA.sbx, idem("thread-a-1"), otpBody(testRcpt)).JSON, "id")
	if msgA == "" {
		t.Fatal("failed to queue message in thread-a")
	}

	// Create inbound addresses in thread-b (foreign) and thread-a (same env).
	_, err := e.svc.CreateInboundAddress(ctx, "thread-b", "sandbox", "inboxb", nil, "store", "")
	e.must(err)
	_, err = e.svc.CreateInboundAddress(ctx, "thread-a", "sandbox", "inboxa", nil, "store", "")
	e.must(err)

	// Foreign environment inbound message referencing thread-a's message must NOT link.
	spB := secure.NewUUID()
	e.must(e.svc.Spool(ctx, spB, service.KindInbound, "external@example.org", []string{"inboxb@" + inDomain}, 128))
	n, err := e.svc.StoreInbound(ctx, service.SpoolItem{
		ID: spB, Kind: service.KindInbound, From: "external@example.org", To: []string{"inboxb@" + inDomain}, Size: 128,
	}, &service.ParsedInbound{
		HeaderFrom: "external@example.org",
		Subject:    "Cross-env probe",
		Text:       "hello",
		Headers:    map[string][]string{"X-DM-Message-ID": {msgA}},
	})
	e.must(err)
	if n != 1 {
		t.Fatalf("expected 1 stored inbound message, got %d", n)
	}
	var linked *string
	e.must(e.pool.QueryRow(ctx, `SELECT in_reply_to_message_id::text FROM inbound_messages WHERE subject='Cross-env probe'`).Scan(&linked))
	if linked != nil {
		t.Fatalf("inbound message in thread-b linked to foreign message %s from thread-a", *linked)
	}

	// Same environment inbound message referencing thread-a's message DOES link.
	spA := secure.NewUUID()
	e.must(e.svc.Spool(ctx, spA, service.KindInbound, "external@example.org", []string{"inboxa@" + inDomain}, 128))
	n, err = e.svc.StoreInbound(ctx, service.SpoolItem{
		ID: spA, Kind: service.KindInbound, From: "external@example.org", To: []string{"inboxa@" + inDomain}, Size: 128,
	}, &service.ParsedInbound{
		HeaderFrom: "external@example.org",
		Subject:    "Same-env reply",
		Text:       "hello back",
		Headers:    map[string][]string{"X-DM-Message-ID": {msgA}},
	})
	e.must(err)
	if n != 1 {
		t.Fatalf("expected 1 stored same-env inbound message, got %d", n)
	}
	e.must(e.pool.QueryRow(ctx, `SELECT in_reply_to_message_id::text FROM inbound_messages WHERE subject='Same-env reply'`).Scan(&linked))
	if linked == nil || *linked != msgA {
		t.Fatalf("same-env inbound message failed to link to %s (got %v)", msgA, linked)
	}

	// A 36-character value that is not a UUID must not abort storage.
	spBad := secure.NewUUID()
	e.must(e.svc.Spool(ctx, spBad, service.KindInbound, "external@example.org", []string{"inboxa@" + inDomain}, 128))
	n, err = e.svc.StoreInbound(ctx, service.SpoolItem{
		ID: spBad, Kind: service.KindInbound, From: "external@example.org", To: []string{"inboxa@" + inDomain}, Size: 128,
	}, &service.ParsedInbound{
		HeaderFrom: "external@example.org",
		Subject:    "Bad reply id",
		Text:       "hello",
		Headers:    map[string][]string{"X-DM-Message-ID": {strings.Repeat("-", 36)}, "In-Reply-To": {"<missing@example.org>"}},
	})
	e.must(err)
	if n != 1 {
		t.Fatalf("invalid reply id aborted storage: %d", n)
	}
}

// TestFormNonceRateLimited verifies GET /v1/forms/:id/nonce is rate-limited per IP.
func TestFormNonceRateLimited(t *testing.T) {
	avoidWindowEdge()
	e := setup(t)
	e.svc.Opts.FormsEnabled = true
	op := e.user("op@njiwa.co.tz", "admin")
	e.provision("nonce-proj")
	formID := str(e.admOK(op, "POST", "/admin/v1/w/nonce-proj/sandbox/forms", map[string]any{
		"name":            "Lead",
		"allowed_origins": []string{"https://site.example.com"},
		"require_nonce":   true,
	}).JSON, "id")

	throttled := false
	for i := 0; i < 40; i++ {
		r := e.raw("GET", "/v1/forms/"+formID+"/nonce", nil, nil)
		if r.Code == 429 {
			throttled = true
			break
		}
		if r.Code != 200 {
			t.Fatalf("unexpected nonce status %d: %s", r.Code, r.Raw)
		}
	}
	if !throttled {
		t.Fatal("form nonce endpoint was not rate-limited")
	}
}

// TestPatchUserIsAtomic verifies that if a PATCH /admin/v1/users/{id} fails
// (e.g., 409 last_operator), earlier fields in the same request (like password
// change) are rolled back and no partial mutation or session revocation occurs.
func TestPatchUserIsAtomic(t *testing.T) {
	e := setup(t)
	ctx := context.Background()
	op := e.user("sole-op@njiwa.co.tz", "admin")
	var opID string
	e.must(e.pool.QueryRow(ctx, `SELECT id::text FROM users WHERE email='sole-op@njiwa.co.tz'`).Scan(&opID))

	// Attempt to change password AND remove installation_operator on the sole operator.
	r := e.adm(op, "PATCH", "/admin/v1/users/"+opID, map[string]any{
		"password":              "should-not-stick-password-123!",
		"installation_operator": false,
	})
	if r.Code != 409 || errCode(r) != "last_operator" {
		t.Fatalf("expected 409 last_operator, got %d %s", r.Code, r.Raw)
	}
	// Existing session must still work and the old password must still work (new password rolled back).
	e.admOK(op, "GET", "/admin/v1/auth/me", nil)
	if res := e.raw("POST", "/admin/v1/auth/login", nil, map[string]any{"email": "sole-op@njiwa.co.tz", "password": adminPass}); res.Code != 200 {
		t.Fatalf("old password stopped working after rolled-back PATCH: %d %s", res.Code, res.Raw)
	}
	if res := e.raw("POST", "/admin/v1/auth/login", nil, map[string]any{"email": "sole-op@njiwa.co.tz", "password": "should-not-stick-password-123!"}); res.Code == 200 {
		t.Fatal("rolled-back password was partially committed")
	}
}
