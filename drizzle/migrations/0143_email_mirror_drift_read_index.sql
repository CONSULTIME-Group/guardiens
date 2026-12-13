CREATE INDEX IF NOT EXISTS email_send_log_deferred_unflushed_created_idx
ON public.email_send_log (created_at)
WHERE status = 'deferred' AND (metadata->>'flushed_at') IS NULL;
COMMENT ON INDEX public.email_send_log_deferred_unflushed_created_idx IS 'Supports the email watchdog deferred mirror lookup without scanning the complete email journal.';