## Convofi Architecture

### Scope
- **Repos**: `backend` (API/webhooks/workers), `web` (SPA), `mobile` (Expo/React Native)
- **Region**: `us-east-1` for all services
- **DNS**: Route 53 hosted zone for `convofi.com`; primary subdomains `api.convofi.com` and `app.convofi.com`
- **Certificates**: ACM wildcard `*.convofi.com` in us-east-1
- **Infra as Code**: Terraform for everything

### High-level components
- **API service** (NestJS on Fastify, ECS Fargate)
  - REST `/v1/*`, OpenAPI source of truth, publishes typed SDK for web/mobile
  - Auth via Amazon Cognito JWT; per-request organization scope
- **Webhooks ingress** (ECS Fargate)
  - Twilio, Google Reviews, Facebook/Instagram
  - Validate signatures → enqueue to SQS → respond 200 quickly
- **Worker service** (ECS Fargate)
  - SQS consumers for transcription summarization, sentiment, review prompts, and webhook normalization
  - Outbox publisher to SNS/SQS for internal events
- **Realtime (phase 2)**
  - Option A: Server-Sent Events; Option B: WebSockets
  - Redis pub/sub fanout
- **Web app**
  - React SPA built with Vite; deployed to S3 + CloudFront
- **Mobile app**
  - Expo + React Native; uses typed SDK and push notifications

### AWS foundation (us-east-1)
- **Networking**: 1 VPC per env (dev/staging/prod), 3 AZs, public/private/data subnets, NAT, security groups
- **Compute**: ECS Fargate services for `api`, `webhooks`, `worker` (Graviton where possible)
- **Data**: RDS Postgres (Multi-AZ, storage autoscaling, PITR); ElastiCache Redis (rate limiting, ephemeral cache)
- **Messaging**: SQS standard queues + DLQs (`webhooks-inbound`, `async-jobs`)
- **Storage**: S3 buckets with KMS for `recordings`, `attachments`, `artifacts` (builds/specs); lifecycle → Intelligent-Tiering at 30d, Deep Archive ≥365d
- **Identity**: Amazon Cognito User Pool + App Clients (web/mobile)
- **Edge**: ALB for `api.convofi.com`, CloudFront for `app.convofi.com`, WAF (Regional for ALB, Global for CloudFront)
- **Observability**: CloudWatch logs/metrics/alarms; X-Ray/OpenTelemetry traces; log retention 30d (non-prod) / 90d (prod)

### Tenancy and data model (summary)
- Multi-tenant via `organization_id` on every domain table
- Tenant-safe composite FKs: e.g., `messages(organization_id, contact_id)` → `contacts(organization_id, id)`
- Unique constraints per org on phones/emails/external IDs
- High-churn tables (`messages`, `calls`, `webhook_events`) indexed on `(organization_id, created_at)`; plan time partitioning later

### Reliability patterns
- **Outbox**: durable `event_outbox` table; workers publish to SNS/SQS
- **Idempotency**: `idempotency_keys` per POST/webhook to avoid duplicates
- **Retries**: exponential backoff; DLQs with alarmed dead-letter processing
- **Zero-downtime**: expand-and-contract DB migrations; rolling ECS deploys

### Security
- Cognito JWT validation; short-lived access tokens + refresh tokens
- KMS encryption (RDS, S3, Secrets Manager); secrets not in images/env files
- WAF managed rules, rate limits, bot control at edge
- TCPA/GDPR basics: consent logging (STOP/START), recording disclosures per location

### Environments
- **dev**: smallest sizes, feature flags enabled
- **staging**: production parity minus scale
- **prod**: Multi-AZ, autoscaling, alarms and on-call

### Domain boundaries (modules)
- Communications: Conversations, Messages, Calls, IVR, Assignments
- Reviews: Reviews, ReviewRequests, Reply templates
- CRM: Contacts, Tags, Segments
- Automation: Triggers, Rules, Schedules
- Analytics: Metrics, Reports, A/B tests
- Billing/Usage: Plans, Meters, Invoices
- Integrations: Twilio, Google, Facebook/Instagram, Zapier
- Platform: Auth, Orgs, Locations, AuditLog, WebhookEvents

### API contract & SDK
- Backend generates OpenAPI JSON on build
- Breaking-change checks via openapi-diff in CI
- Typed SDK (`@convofi/api-sdk`) published to GitHub Packages; web/mobile pin versions

### Disaster recovery & backups
- RDS automated backups + PITR; snapshot retention policy
- S3 versioning and lifecycle; recordings retained ≥1 year (configurable, tiered)
- IaC-driven rebuilds; runbooks for restore and DNS failover

### Why ECS Fargate (initially)
- Minimal ops (no servers/patching), secure by default, predictable cost at our scale
- Avoids Lambda cold starts and EKS operational burden while we’re small 

## Telephony & Realtime additions

### Realtime (Phase 1 now, Phase 2 later)
- Phase 1: Server-Sent Events endpoint `GET /v1/realtime/stream` (per organization)
  - Heartbeats every 15–30s, reconnect with lastEventId
  - Event types: `incoming_call`, `call_updated`, `call_ended`, `message_created`
- Phase 2: WebSocket service with Redis pub/sub for horizontal fanout

### Voice and call control
- Webhooks (Twilio → API)
  - `POST /v1/webhooks/twilio/voice` (inbound PSTN)
  - `POST /v1/webhooks/twilio/status` (call and message status callbacks)
- TwiML handlers (API → Twilio)
  - `GET /v1/voice/inbound-twiml` (enqueue caller into `org-{orgId}-voice`)
  - `GET /v1/voice/bridge-twiml` (bridge agent Client to queue)
- Client/device
  - `GET /v1/voice/token` → Twilio Voice Access Token (identity `client:org-{orgId}-user-{userId}`)
- Call lifecycle actions
  - `POST /v1/calls/:sid/claim` (reserve; short TTL)
  - `POST /v1/calls/:sid/answer` (dial agent client; bridge to queue)
  - `POST /v1/calls/:sid/release` (release reservation)

### Number provisioning
- `GET /v1/orgs/:orgId/channels/phone/available?country=US&areaCode=415`
- `POST /v1/orgs/:orgId/channels/phone/provision { areaCode, capabilities: ["sms","voice"] }`
- `POST /v1/orgs/:orgId/channels/phone/connect { accountSid, apiKeySid, apiKeySecret }` (BYO)
- Writes `channels` (VOICE and/or SMS) and stores credentials in Secrets Manager

### Data model impact
- `calls` gains: `state`, `queue`, `claimed_by_user_id`, `answered_by_user_id`, timestamps for claimed/answered/bridged/ended; `external_id` = Twilio CallSid
- Indexes: `(organization_id, state, created_at)`

### Frontend consumption
- Web and mobile subscribe to SSE/WS; when `incoming_call` arrives, they can claim and answer.
- Mobile uses Twilio Voice SDK with VoIP/FCM push for background ringing. 

## Billing & Payments

### Overview
- Provider: Stripe Billing for subscriptions and metered overages
- Contract-first: backend owns Stripe integration; frontends use simple endpoints and Stripe-hosted Portal
- Pricing (initial): Standard $199/mo includes 1,500 SMS + 1,500 call minutes; overages per PRD

### Components
- Billing service (inside API/worker):
  - Webhook handler for `customer.subscription.*`, `invoice.*`, `payment_intent.*`
  - Usage aggregator that rolls up SMS and call minutes to `usage_daily`
  - Usage publisher that reports metered usage to Stripe with idempotent keys
- Data: `billing_customers`, `billing_subscriptions`, `billing_invoices`, `usage_daily`, optional `plans` & `entitlements`
- Queues: `billing-usage` (DLQ enabled) for async reporting

### API surface
- `GET /v1/billing/subscription` → plan, status, period
- `GET /v1/billing/portal` → Stripe Portal URL
- `POST /v1/billing/checkout-session` (optional first payment via Checkout)
- `POST /v1/webhooks/stripe` → Stripe webhooks (idempotent)

### Usage pipeline
- Domain events on outbound SMS and completed call legs append usage deltas to an outbox
- Worker consumes outbox → updates `usage_daily` and enqueues `billing-usage`
- Usage publisher sends `sms_unit` and `call_minute` to Stripe with idempotency keys `org-{orgId}-{yyyymmdd}-{meter}`

### Dunning & entitlements
- Stripe dunning handles retries; webhook updates subscription status
- App enforces entitlements: soft-degrade on `past_due`, block outbound on `canceled` while keeping inbound 

## Voicemail handling
- If no agent claims/answers within `VOICEMAIL_MAX_WAIT_SECONDS`, inbound call is redirected to voicemail TwiML.
- Twilio records message and posts Recording callbacks; worker copies recording to S3 under `voicemail/` prefix, stores a `voicemails` row, and emits `voicemail_created` realtime event.
- Endpoints:
  - `GET /v1/voicemails?contactId=&limit=&cursor=` → `{ items: VoicemailDto[], nextCursor?: string }`
  - `GET /v1/voicemails/:id` (includes transcription)
  - `GET /v1/voicemails/:id/media-url` or `GET /v1/media/voicemails/:voicemailSid/url` (short-lived pre-signed URL)
  - `PUT /v1/voicemails/:id/mark-listened`
- UI shows unread voicemail badge; click-to-play from S3 via short-lived URL returned by media URL endpoints.

## Data deletion (Right to Erasure)
- Asynchronous erasure pipeline for contacts and organizations.
- Endpoints:
  - `DELETE /v1/contacts/:id` → 202 Accepted; enqueues an erasure request
  - `POST /v1/orgs/:orgId/erasure` → admin-only; irreversible
  - `GET /v1/erasure/:requestId` → status
- Processing:
  - `erasure-worker` resolves references, hard-deletes PII (`contacts`, `attachments`, `voicemails`), redacts text bodies in `messages`/`calls` (`[redacted]`) while keeping metrics
  - Audit trail in `erasure_requests` and `erasure_events`
- Safeguards: confirmation flows, grace delay (e.g., 24h) before execution, cancellation option within grace window. 