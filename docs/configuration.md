## Configuration Reference

### Secrets (AWS Secrets Manager)
- `db/password`
- `twilio/{orgId}/accountSid`, `twilio/{orgId}/apiKeySid`, `twilio/{orgId}/apiKeySecret`
- `stripe/apiKey`, `stripe/webhookSecret`
- `google/credentials` (future), `facebook/appSecret` (future)

### Parameters (SSM Parameter Store)
- `APP_ENV` = dev|staging|prod
- `FRONTEND_ORIGIN` (CORS)
- `VOICE_QUEUE_PREFIX` (default `org-`)
- `TWILIO_WAIT_AUDIO_URL`
- `RECORDING_DISCLOSURE_ENABLED` = true|false

### Additional parameters
- `VOICEMAIL_MAX_WAIT_SECONDS` (e.g., 25)
- `VOICEMAIL_S3_PREFIX` (default `voicemail/`)
- `ERASURE_GRACE_HOURS` (default 24)
- `ERASURE_BATCH_SIZE` (default 500)

### Per-service env
- API/webhooks/worker: DB connection, Redis endpoint, SQS queue names, tracing, log level
- Web: API base URL, Stripe public key
- Mobile: API base URL, Twilio Voice domain, Stripe public key

### Certificates & domains
- ACM wildcard `*.convofi.com`
- Route 53 records: `api.convofi.com`, `app.convofi.com` 