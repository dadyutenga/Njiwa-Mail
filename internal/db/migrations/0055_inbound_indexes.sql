-- In-reply lookups match the original outbound Message-ID.
CREATE INDEX IF NOT EXISTS messages_smtp_message_id ON messages (environment_id, smtp_message_id)
  WHERE smtp_message_id IS NOT NULL AND smtp_message_id <> '';
