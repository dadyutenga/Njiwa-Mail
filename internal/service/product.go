package service

import (
	"bytes"
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"github.com/njiwa-tz/mail/internal/db"
	"strings"
	"time"

	"github.com/njiwa-tz/mail/internal/secure"
)

// Cancel stops a queued or scheduled message before submission starts.
func (s *Service) Cancel(ctx context.Context, p *Principal, id string) error {
	if !uuidRe.MatchString(id) {
		return newErr(404, "not_found")
	}
	tag, err := s.Pool.Exec(ctx, `UPDATE messages SET state='cancelled', payload_enc=NULL, completed_at=now(), updated_at=now()
WHERE id=$1 AND project_id=$2 AND environment_id=$3 AND state IN ('queued','scheduled')`, id, p.ProjectID, p.EnvironmentID)
	if err != nil {
		return unavailable("cancel", err)
	}
	if tag.RowsAffected() == 0 {
		return newErr(409, "not_cancellable")
	}
	_, _ = s.Pool.Exec(ctx, `DELETE FROM message_attachments WHERE message_id=$1`, id)
	_, _ = s.Pool.Exec(ctx, `INSERT INTO message_events(message_id, event_type, reason_code) VALUES ($1,'cancelled','operator_or_client')`, id)
	return nil
}

// BatchResult is one item of POST /v1/emails/batch.
type BatchResult struct {
	Index  int    `json:"index"`
	ID     string `json:"id,omitempty"`
	Status int    `json:"status"`
	State  string `json:"state,omitempty"`
	Code   string `json:"code,omitempty"`
}

// AcceptBatch queues up to 100 messages. Each item has its own idempotency key
// and its own result; one rejection does not roll back the others.
func (s *Service) AcceptBatch(ctx context.Context, p *Principal, messages []json.RawMessage) ([]BatchResult, error) {
	if len(messages) == 0 || len(messages) > 100 {
		return nil, invalid("invalid_batch")
	}
	out := make([]BatchResult, len(messages))
	for i, raw := range messages {
		out[i].Index = i
		var item struct {
			SendRequest
			IdempotencyKey string `json:"idempotency_key"`
		}
		dec := json.NewDecoder(bytes.NewReader(raw))
		dec.UseNumber()
		dec.DisallowUnknownFields()
		if err := dec.Decode(&item); err != nil {
			out[i].Status, out[i].Code = 422, "invalid_request"
			continue
		}
		acc, err := s.acceptRequest(ctx, p, item.IdempotencyKey, item.SendRequest)
		if err != nil {
			e, _ := IsError(err)
			if e == nil {
				e = &Error{Status: 503, Code: "service_unavailable"}
			}
			out[i].Status, out[i].Code = e.Status, e.Code
			continue
		}
		out[i].Status, out[i].ID, out[i].State = 202, acc.ID, acc.Status
	}
	return out, nil
}

func (s *Service) CreateDomain(ctx context.Context, project, name, purpose string) (id, token string, err error) {
	if purpose == "inbound" { // the pre-workspace name; the schema now says receiving
		purpose = "receiving"
	}
	if purpose != "sending" && purpose != "receiving" && purpose != "both" {
		return "", "", badRequest("purpose must be sending, receiving or both")
	}
	name, ok := NormalizeDomain(name)
	if !ok {
		return "", "", badRequest("invalid domain")
	}
	var pid string
	if err := s.Pool.QueryRow(ctx, `SELECT id::text FROM projects WHERE name=$1`, project).Scan(&pid); err != nil {
		return "", "", notFound(err)
	}
	buf := make([]byte, 18)
	if _, err := rand.Read(buf); err != nil {
		return "", "", unavailable("token", err)
	}
	token = base64.RawURLEncoding.EncodeToString(buf)
	err = s.Pool.QueryRow(ctx, `INSERT INTO domains(project_id, name, purpose, verify_token) VALUES ($1,$2,$3,$4)
ON CONFLICT (project_id, name, purpose) DO UPDATE SET name=EXCLUDED.name RETURNING id::text, verify_token`, pid, name, purpose, token).Scan(&id, &token)
	if err != nil {
		return "", "", unavailable("domain", err)
	}
	return id, token, nil
}

func (s *Service) ListDomains(ctx context.Context, pg Page) ([]map[string]any, bool, error) {
	return s.page(ctx, pg, `SELECT d.id::text AS id, p.name AS project, d.name, d.purpose, d.verified_at, d.spf_ok, d.dkim_ok, d.dmarc_ok, d.created_at,
  'njiwa-mail-verify=' || d.verify_token AS txt_challenge
FROM domains d JOIN projects p ON p.id=d.project_id ORDER BY d.name`)
}

// VerifyDomain checks the TXT challenge and the mail records. Live sending stays
// blocked until the challenge, SPF, DKIM and DMARC all pass.
func (s *Service) VerifyDomain(ctx context.Context, id string, r Resolver) error {
	if !uuidRe.MatchString(id) {
		return newErr(404, "not_found")
	}
	var name string
	if err := s.Pool.QueryRow(ctx, `SELECT name FROM domains WHERE id=$1`, id).Scan(&name); err != nil {
		return notFound(err)
	}
	// One verification path: the same DNS evaluation and domain claim as the
	// Domains page, so this older route cannot mark a domain verified on its own.
	recs, err := s.CheckDomain(ctx, id, r)
	if err != nil {
		return err
	}
	ready := true
	for _, rec := range recs {
		if rec.Key == "ownership" || rec.Key == "spf" || rec.Key == "dkim" || rec.Key == "dmarc" {
			ready = ready && rec.Pass
		}
	}
	if !ready {
		_ = s.Audit(ctx, Actor{Name: "scheduler"}, "domain.not_ready", "domain", id, map[string]any{"name": name})
	}
	return nil
}

func (s *Service) Analytics(ctx context.Context, project, mode, template, domain string) ([]map[string]any, error) {
	return s.maps(ctx, `SELECT to_char(m.created_at AT TIME ZONE 'Africa/Dar_es_Salaam', 'YYYY-MM-DD') AS day,
  count(*) FILTER (WHERE m.state='submitted') AS submitted,
  count(*) FILTER (WHERE m.state='failed') AS failed,
  count(*) FILTER (WHERE m.state='unknown') AS unknown,
  count(*) FILTER (WHERE m.bounce_state='hard') AS hard,
  count(*) FILTER (WHERE m.bounce_state='soft') AS soft
FROM messages m JOIN projects p ON p.id=m.project_id JOIN environments e ON e.id=m.environment_id
WHERE ($1='' OR p.name=$1) AND ($2='' OR e.mode=$2) AND ($3='' OR m.template=$3)
  AND ($4='' OR EXISTS (SELECT 1 FROM domains d WHERE d.project_id=m.project_id AND d.name=$4))
GROUP BY 1 ORDER BY 1`, project, mode, template, domain)
}

func (s *Service) ListSessions(ctx context.Context, userID string) ([]map[string]any, error) {
	return s.maps(ctx, `SELECT encode(s.token_hash,'hex') AS id, s.ip, s.user_agent, s.created_at, s.expires_at
FROM sessions s JOIN users u ON u.id=s.user_id
WHERE s.user_id=$1 AND s.expires_at>now() AND s.auth_version=u.auth_version AND NOT u.disabled
ORDER BY s.created_at DESC`, userID)
}

// MySessions lists the signed-in user's live sessions and marks the one making this request.
func (s *Service) MySessions(ctx context.Context, u *AdminUser) ([]map[string]any, error) {
	return s.maps(ctx, `SELECT encode(s.token_hash,'hex') AS id, s.ip, s.user_agent, s.created_at, s.expires_at, s.token_hash=$2 AS current
FROM sessions s JOIN users u ON u.id=s.user_id
WHERE s.user_id=$1 AND s.expires_at>now() AND s.auth_version=u.auth_version AND NOT u.disabled
ORDER BY s.token_hash=$2 DESC, s.created_at DESC`, u.ID, u.tokenHash)
}

func (s *Service) RevokeSession(ctx context.Context, userID, id string) error {
	hash, err := hex.DecodeString(id)
	if err != nil {
		return newErr(404, "not_found")
	}
	tag, err := s.Pool.Exec(ctx, `DELETE FROM sessions WHERE user_id=$1 AND token_hash=$2`, userID, hash)
	if err != nil {
		return unavailable("session_revoke", err)
	}
	if tag.RowsAffected() == 0 {
		return newErr(404, "not_found")
	}
	return nil
}

func (s *Service) RequestPasswordReset(ctx context.Context, email string) error {
	return s.RequestPasswordResetFrom(ctx, email, "")
}

func (s *Service) RequestPasswordResetFrom(ctx context.Context, email, ip string) error {
	if ip != "" {
		wait, ok, err := s.hitNow(ctx, "reset:ip:"+ip, 15*time.Minute, 10)
		if err != nil {
			return unavailable("reset_throttle", err)
		}
		if !ok {
			return &Error{Status: 429, Code: "too_many_attempts", RetryAfter: wait}
		}
	}
	e, ok := NormalizeEmail(email)
	if !ok {
		return nil
	}
	acct := hex.EncodeToString(s.Box.MAC("reset-account", []byte(e)))
	if _, ok, err := s.hitNow(ctx, "reset:acct:"+acct, 15*time.Minute, 3); err != nil {
		return unavailable("reset_throttle", err)
	} else if !ok {
		return nil // stay indistinguishable from an unknown account
	}
	var id string
	err := s.Pool.QueryRow(ctx, `SELECT id::text FROM users WHERE email=$1 AND NOT disabled`, e).Scan(&id)
	if errors.Is(err, db.ErrNoRows) {
		return nil
	}
	if err != nil {
		return unavailable("reset_lookup", err)
	}
	buf := make([]byte, 32)
	if _, err := rand.Read(buf); err != nil {
		return unavailable("reset_token", err)
	}
	token := base64.RawURLEncoding.EncodeToString(buf)
	sum := sha256.Sum256([]byte(token))
	link := strings.TrimRight(s.Opts.PublicURL, "/") + "/reset-password?token=" + token
	// Live only. Sandbox mail is captured and readable by every admin, so a
	// recovery token queued there is an account takeover. No live sender means
	// the token stays hashed and is not written into any readable body.
	var from, name, pid, eid string
	senderErr := s.Pool.QueryRow(ctx, `SELECT si.email, si.display_name, e.project_id::text, e.id::text
FROM sender_identities si
JOIN environments e ON e.id=si.environment_id AND e.enabled
JOIN projects p ON p.id=e.project_id AND p.enabled AND p.archived_at IS NULL
WHERE e.mode='live' AND si.disabled_at IS NULL
ORDER BY si.created_at
LIMIT 1`).Scan(&from, &name, &pid, &eid)
	if errors.Is(senderErr, db.ErrNoRows) {
		return nil
	}
	if senderErr != nil {
		return unavailable("reset_sender", senderErr)
	}
	mid := secure.NewUUID()
	body, err := json.Marshal(Payload{From: from, FromName: name, To: e, Template: "raw", Raw: true, Confidential: true, Subject: "Password reset", Text: "Reset your Njiwa Mail password: " + link + s.organizationFooter(ctx)})
	if err != nil {
		return unavailable("reset_encode", err)
	}
	sealed, err := s.Box.Seal(body, []byte(mid))
	if err != nil {
		return unavailable("reset_seal", err)
	}
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return unavailable("reset_begin", err)
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `DELETE FROM password_resets WHERE user_id=$1 OR expires_at <= now()`, id); err != nil {
		return unavailable("reset_prune", err)
	}
	if _, err := tx.Exec(ctx, `INSERT INTO password_resets(token_hash, user_id, expires_at) VALUES ($1,$2, now() + interval '1 hour')`, sum[:], id); err != nil {
		return unavailable("reset_store", err)
	}
	if _, err = tx.Exec(ctx, `INSERT INTO messages (id, project_id, environment_id, template, template_version, state, payload_enc,
recipient_hash, request_hmac, idempotency_key, metadata, expires_at, locale, priority)
VALUES ($1,$2,$3,'raw',0,'queued',$4,$5,$6,$7,'{"purpose":"password_reset"}', now() + interval '1 hour', 'en', 'high')`,
		mid, pid, eid, sealed, s.Box.MAC("recipient", []byte(e)), s.Box.MAC("request", body), "reset-"+mid); err != nil {
		return unavailable("reset_queue", err)
	}
	return tx.Commit(ctx)
}

func (s *Service) ResetPassword(ctx context.Context, token, password string) error {
	return s.ResetPasswordFrom(ctx, token, password, "")
}

func (s *Service) ResetPasswordFrom(ctx context.Context, token, password, ip string) error {
	if ip != "" {
		wait, ok, err := s.hitNow(ctx, "reset_complete:ip:"+ip, 15*time.Minute, 20)
		if err != nil {
			return unavailable("reset_throttle", err)
		}
		if !ok {
			return &Error{Status: 429, Code: "too_many_attempts", RetryAfter: wait}
		}
	}
	if token == "" || len(token) > 256 {
		return newErr(400, "invalid_request")
	}
	if err := checkPassword(password); err != nil {
		return err
	}
	hash, err := hashPasswordContext(ctx, password)
	if err != nil {
		return unavailable("password_hash_busy", err)
	}
	sum := sha256.Sum256([]byte(token))
	tx, err := s.Pool.Begin(ctx)
	if err != nil {
		return unavailable("reset_begin", err)
	}
	defer tx.Rollback(ctx)
	if _, err := tx.Exec(ctx, `SELECT pg_advisory_xact_lock(727003)`); err != nil {
		return unavailable("reset_lock", err)
	}
	var userID string
	err = tx.QueryRow(ctx, `DELETE FROM password_resets WHERE token_hash=$1 AND expires_at>now() RETURNING user_id::text`, sum[:]).Scan(&userID)
	if errors.Is(err, db.ErrNoRows) {
		return newErr(400, "invalid_request")
	}
	if err != nil {
		return unavailable("reset", err)
	}
	var email string
	err = tx.QueryRow(ctx, `UPDATE users SET password_hash=$2, auth_version=auth_version+1 WHERE id=$1 AND NOT disabled RETURNING email`, userID, hash).Scan(&email)
	if errors.Is(err, db.ErrNoRows) {
		return newErr(400, "invalid_request")
	}
	if err != nil {
		return unavailable("reset_update", err)
	}
	if _, err := tx.Exec(ctx, `DELETE FROM sessions WHERE user_id=$1`, userID); err != nil {
		return unavailable("session_revoke", err)
	}
	if err := audit(ctx, tx, Actor{UserID: userID, Name: email}, "auth.password_reset", "user", userID, map[string]any{"ip": ip}); err != nil {
		return unavailable("audit", err)
	}
	if err := tx.Commit(ctx); err != nil {
		return unavailable("commit", err)
	}
	_ = s.SealAudit(ctx)
	return nil
}

func (s *Service) SaveAlertChannel(ctx context.Context, kind, target string) error {
	if kind != "email" && kind != "webhook" {
		return badRequest("kind must be email or webhook")
	}
	if kind == "email" {
		if _, ok := NormalizeEmail(target); !ok {
			return badRequest("invalid email address")
		}
	}
	_, err := s.Pool.Exec(ctx, `INSERT INTO alert_channels(kind, target) VALUES ($1,$2)`, kind, target)
	if err != nil {
		return unavailable("alert_channel", err)
	}
	return nil
}

func (s *Service) ListAlertChannels(ctx context.Context) ([]map[string]any, error) {
	return s.maps(ctx, `SELECT id::text AS id, kind, target, enabled, created_at FROM alert_channels ORDER BY created_at`)
}

// DailySummary is the text of the admin summary. The caller sends it when SMTP is configured.
func (s *Service) DailySummary(ctx context.Context) (string, []string, error) {
	var submitted, failed, unknown, inbound int
	err := s.Pool.QueryRow(ctx, `SELECT
 (SELECT count(*) FROM messages WHERE state='submitted' AND submitted_at > now() - interval '1 day'),
 (SELECT count(*) FROM messages WHERE state='failed' AND completed_at > now() - interval '1 day'),
 (SELECT count(*) FROM messages WHERE state='unknown'),
 (SELECT count(*) FROM inbound_messages WHERE received_at > now() - interval '1 day')`).Scan(&submitted, &failed, &unknown, &inbound)
	if err != nil {
		return "", nil, unavailable("summary", err)
	}
	body := fmt.Sprintf("Njiwa Mail daily summary\nsubmitted: %d\nfailed: %d\nunknown: %d\ninbound: %d\n", submitted, failed, unknown, inbound)
	rows, err := s.Pool.Query(ctx, `SELECT email FROM users WHERE NOT disabled ORDER BY email`)
	if err != nil {
		return "", nil, unavailable("summary_recipients", err)
	}
	defer rows.Close()
	var to []string
	for rows.Next() {
		var e string
		if err := rows.Scan(&e); err != nil {
			return "", nil, err
		}
		to = append(to, e)
	}
	return body, to, rows.Err()
}
