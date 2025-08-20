## Runbooks

### Deploy backend
1) Merge to main → CI builds pushes images, runs migrations, updates ECS services
2) Verify `GET /health` 200, check CloudWatch alarms, inspect logs

### Rotate secrets
1) Update Secrets Manager entry
2) Restart ECS tasks; verify connectivity

### Stripe webhook failures
1) Check `POST /v1/webhooks/stripe` logs and DLQ
2) Replay from Stripe dashboard; confirm signature secret

### SQS backlog
1) Inspect `ApproximateAgeOfOldestMessage`
2) Scale worker desired count; check DLQ for poison messages

### Twilio webhooks 403
1) Verify signature validation key; confirm correct account/subaccount
2) Check Route 53 DNS and ALB/WAF blocks

### RDS pressure
1) Check CPU/Connections; enable Performance Insights
2) Examine slow queries; add indexes; scale instance/storage if needed

### Incident template
- Impact, Timeline, Suspected cause, Mitigations tried, Current status, Next steps 

### Voicemail issues
1) Playback fails → verify S3 object exists and pre-signed URL validity; check bucket KMS policy
2) Missing voicemail → confirm `RecordingStatusCallback` delivery and worker logs

### Data deletion request
1) Validate authority (org admin) and ticket link
2) Submit via API or directly insert `erasure_requests` with grace
3) Monitor worker logs and `erasure_events` until completion
4) Verify S3 deletions for attachments/voicemails 