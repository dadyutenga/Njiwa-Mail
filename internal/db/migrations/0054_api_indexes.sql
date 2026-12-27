-- Contact limits and project-scoped lists count by project.
CREATE INDEX IF NOT EXISTS contacts_project ON contacts (project_id);

-- Segment filters look up contacts by domain inside one environment.
CREATE INDEX IF NOT EXISTS contacts_env_domain ON contacts (environment_id, email_domain);

-- Workspace bounce counts and overview cards filter by environment.
CREATE INDEX IF NOT EXISTS bounces_environment ON bounces (environment_id, received_at DESC);

-- Metrics count recent retry_scheduled events by reason.
CREATE INDEX IF NOT EXISTS message_events_retry ON message_events (reason_code, created_at)
  WHERE event_type = 'retry_scheduled';

-- Message detail lists webhook deliveries for one message id in the payload.
CREATE INDEX IF NOT EXISTS webhook_deliveries_message ON webhook_deliveries ((payload->>'message_id'));

-- Open and click deduplication looks up a recipient, not a campaign.
CREATE INDEX IF NOT EXISTS tracking_events_recipient ON tracking_events (recipient_id, kind);

-- Report sender-domain filters use split_part(sender, '@', 2).
CREATE INDEX IF NOT EXISTS messages_sender_domain ON messages ((split_part(sender, '@', 2)));
