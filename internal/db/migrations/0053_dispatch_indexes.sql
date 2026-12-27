-- Lookups and deletes by message: LoadAttachments, finish, retention.
CREATE INDEX IF NOT EXISTS message_attachments_message ON message_attachments (message_id);

-- Threading and retention of inbound replies.
CREATE INDEX IF NOT EXISTS inbound_messages_in_reply_to ON inbound_messages (in_reply_to_message_id)
  WHERE in_reply_to_message_id IS NOT NULL;

-- ExpireDue and PromoteScheduled scan by deadline among unfinished rows.
CREATE INDEX IF NOT EXISTS messages_expires_due ON messages (expires_at)
  WHERE state IN ('queued', 'retry_wait', 'scheduled');

-- Claim joins environments and prefers high priority, then transactional mail
-- over bulk, then the next attempt time. environment_id lets a mode-filtered
-- claim stop without walking the other mode's queue.
CREATE INDEX IF NOT EXISTS messages_claim_mode ON messages (
  environment_id, (priority = 'high') DESC, (source = 'bulk'), next_attempt_at
) WHERE state IN ('queued', 'retry_wait');

-- Daily bulk counts for campaign pacing.
CREATE INDEX IF NOT EXISTS messages_bulk_created ON messages (environment_id, created_at)
  WHERE source = 'bulk';
