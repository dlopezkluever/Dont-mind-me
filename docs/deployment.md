## Deployment Guide

### Environments
- dev, staging, prod (all us-east-1)

### DNS and certificates
- Route 53 hosted zone for `convofi.com`
- ACM wildcard `*.convofi.com` (DNS validation)
- Records:
  - `api.convofi.com` → ALB (A/AAAA alias)
  - `app.convofi.com` → CloudFront (A/AAAA alias)

### CI/CD
- **Backend repo**
  - Build Docker images for `api`, `webhooks`, `worker` and push to ECR
  - Run DB migrations as a one-off ECS task
  - Deploy ECS services via Terraform or task definition updates
  - Publish OpenAPI JSON and `@convofi/api-sdk` to GitHub Packages on tag
- **Web repo**
  - Build SPA; upload to S3; create/refresh CloudFront invalidation
- **Mobile repo**
  - EAS build profiles per environment; consume SDK

### Terraform (backends)
- Remote state: S3 bucket + DynamoDB lock table
- GitHub OIDC: short-lived credentials for CI to assume deploy role
- Modules per env: `vpc`, `rds`, `redis`, `ecr`, `ecs`, `alb`, `waf`, `acm`, `route53`, `sqs`, `s3`, `cognito`

### Rollouts
- ECS rolling deployments with health checks
- Zero-downtime DB migrations (expand-and-contract)
- Feature flags for risky changes

### Observability & alarms
- CloudWatch alarms: API 5xx, ALB target unhealthy, RDS CPU/connections, SQS age/depth
- Dashboards per env; X-Ray traces sampled

### Secrets & config
- AWS Secrets Manager for DB passwords, provider tokens (Twilio, Google)
- Parameter Store for non-secrets configuration 

## Telephony provisioning & Twilio config

### Strategy
- Preferred: one Twilio Subaccount per organization (isolation, cost visibility). BYO supported.
- SMS via Messaging Service per org; Voice via number Voice URL + Queue bridging.

### Secrets
- Store credentials in AWS Secrets Manager:
  - For Convofi-managed subaccounts: `twilio/{orgId}/accountSid`, `twilio/{orgId}/apiKeySid`, `twilio/{orgId}/apiKeySecret`
  - For shared master/BYO: `twilio/master/*` or `twilio/{orgId}/*`

### Webhooks (Twilio → API)
- Voice: `POST https://api.convofi.com/v1/webhooks/twilio/voice`
- SMS: `POST https://api.convofi.com/v1/webhooks/twilio/sms`
- Status callbacks: `POST https://api.convofi.com/v1/webhooks/twilio/status`
- Validate signatures; do not IP-allowlist only.

### TwiML handlers (API → Twilio)
- `GET https://api.convofi.com/v1/voice/inbound-twiml`
- `GET https://api.convofi.com/v1/voice/bridge-twiml`

### SQS wiring
- Queues: `webhooks-inbound` (DLQ: `webhooks-inbound-dlq`), `async-jobs` (DLQ)
- Webhook controllers enqueue raw payloads; workers normalize and write domain rows
- Alarms on `ApproximateAgeOfOldestMessage` and DLQ `NumberOfMessagesVisible`

### Env/params
- Parameter Store keys (non-secret): `VOICE_QUEUE_PREFIX`, `TWILIO_WAIT_AUDIO_URL`, `RECORDING_DISCLOSURE_ENABLED` 

## Stripe deployment
- Create Stripe account and live/test keys; store in Secrets Manager: `stripe/apiKey`, `stripe/webhookSecret`
- Webhook endpoint: `POST https://api.convofi.com/v1/webhooks/stripe`
- Products/Prices:
  - `standard_monthly` ($199/mo)
  - Meters: `sms_unit`, `call_minute` (report usage via API)
- Customer Portal: enable and restrict to allowed actions (update PM, download invoices, manage subscription)
- CI: seed products/prices in non-prod using Stripe API on first deploy (idempotent) 

## Billing infrastructure
- **Secrets**: `stripe/apiKey`, `stripe/webhookSecret` in Secrets Manager (per env)
- **Webhook ingress**: `POST /v1/webhooks/stripe` on API behind ALB + WAF; validate signatures and idempotency
- **Queues**: `billing-usage` (Standard SQS) with DLQ; worker service scales on queue depth
- **Workers**: `stripe-usage-worker` ECS service publishes usage to Stripe
- **Schedulers**: CloudWatch rule (cron hourly) triggers `usage-aggregation` task to roll up `usage_events` → `usage_daily`
- **Dashboards/alarms**: alerts for webhook 4xx/5xx spikes, DLQ messages > 0, worker failures

## CI/CD additions
- Seed Stripe products/prices in non-prod (idempotent) on first deploy
- Migrate billing tables with backend releases
- Run a smoke test: create fake org → generate usage event → ensure daily rollup updated (non-prod only) 

## Voicemail deployment
- Use existing `recordings` S3 bucket with prefix `voicemail/`
- Twilio `RecordingStatusCallback` → `/v1/webhooks/twilio/status`; worker fetches recording and stores to S3; set lifecycle same as recordings (≥1 year)
- API generates pre-signed URLs for playback; `voicemails` table stores metadata

## Data deletion deployment
- ECS `erasure-worker` service with IAM to delete S3 objects under `attachments/` and `voicemail/`
- SQS `erasure-requests` queue (DLQ enabled) consumed by erasure worker
- Optional grace scheduler: CloudWatch rule runs hourly to pick up due requests where `grace_until <= now()`
- Alarms on DLQ, worker errors 