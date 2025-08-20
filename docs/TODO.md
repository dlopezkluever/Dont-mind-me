## Convofi Backend – Remaining TODOs

### API surface (contract-first)
- [x] Implement full cursor pagination (limit/cursor) on all list endpoints
- [ ] Uniform JSON error envelopes and standardized error codes across modules
- [x] Add `/v1/orgs/me/metrics` for dashboard KPIs
- [x] Add media access endpoints (pre-signed S3 URLs) for recordings/attachments
- [x] Add `/v1/voicemails`, `/v1/voicemails/:id`, and `PUT /v1/voicemails/:id/mark-listened`
- [x] Add `/v1/voice/token` (Twilio Access Token) for web/mobile clients
- [x] Number provisioning endpoints:
  - [x] `GET /v1/orgs/:orgId/channels/phone/available` (filters)
  - [x] `POST /v1/orgs/:orgId/channels/phone/provision`
  - [x] `POST /v1/orgs/:orgId/channels/phone/connect` (BYO credentials)

### Domain services & repositories
- [ ] Messages service: Twilio send via Messaging Service; inbound normalization; attachments
- [ ] Calls service: claim/answer/release lifecycles; state transitions; recording/transcription fields
- [ ] Reviews service: ingest Google reviews; reply endpoint; competitor baseline (future)
- [ ] Contacts service: E.164 normalization; consent logging; STOP/START handling
- [x] Analytics service: Metrics aggregation for org dashboard

### Workers and queues
- [ ] Implement `apps/worker` SQS consumers:
  - [ ] `webhooks-inbound` → normalize and write domain rows (`messages`, `calls`, `reviews`)
  - [ ] `async-jobs` → transcription/summaries/sentiment
  - [ ] `billing-usage` → report metered usage to Stripe
  - [ ] `erasure-requests` → execute redaction/deletions
- [x] Outbox pattern: durable `event_outbox` and publisher loop (schema ready)
- [ ] Idempotency for webhooks via provider SID/ID

### Billing (Stripe)
- [ ] Webhook handlers for `customer.subscription.*`, `invoice.*`, `payment_intent.*`
- [ ] Usage aggregation → `usage_daily`; usage publisher with idempotency keys `org-{orgId}-{yyyymmdd}-{meter}`
- [ ] Entitlements enforcement: soft-degrade on `past_due`, block outbound on `canceled`
- [x] `GET /v1/billing/subscription` enrich with period and usage

### Telephony (Twilio Voice + SMS)
- [ ] Validate signatures on all Twilio webhooks (voice/sms/status) – now wired, finish SQS enqueue + handlers
- [x] TwiML handlers: finalize `inbound-twiml`, `bridge-twiml`, `queue-wait` (disclosures)
- [ ] Implement voicemail fallback and storage pipeline
- [ ] A2P 10DLC/toll-free verification process tracking per org

### Realtime (SSE, later WS)
- [ ] Emit org-scoped events: `incoming_call`, `call_updated`, `call_ended`, `message_created`, `voicemail_created`
- [ ] Support `Last-Event-ID` resume and heartbeats configuration
- [ ] (Phase 2) WebSocket + Redis pub/sub fanout

### Data & schema ✅ **COMPLETED**
- [x] Complete schema per `docs/schema.md`:
  - [x] `channels`, `calls` (state, queue, claim/answer timestamps)
  - [x] `reviews`, `attachments`, `webhook_events`, `event_outbox`
  - [x] Billing tables: `billing_customers`, `billing_subscriptions`, `billing_invoices`, `usage_daily`, `usage_events`
  - [x] `voicemails`; erasure tables `erasure_requests`, `erasure_events`
- [x] Indexes and unique constraints per-tenant; add BRIN for large tables later
- [x] Migrations (expand-and-contract) and seed scripts

### Security & compliance
- [ ] Cognito role/claims mapping; multi-org memberships; per-request org scope enforcement
- [ ] STOP/START/HELP keyword handling with consent logging
- [ ] Call recording disclosures (configurable) and evidence logging
- [ ] Data retention policies for S3 recordings and PII redaction flows
- [ ] Right to Erasure endpoints and worker implementation; status endpoint `/v1/erasure/:requestId`

### Performance & limits
- [ ] Move rate limiting to Redis (per org+user) for multi-instance; add `X-RateLimit-Reset`
- [ ] Token bucket tuning per endpoint; WAF rules alignment
- [ ] Caching policy for hot reads (Redis) and DTO response shaping

### Observability & runbooks
- [ ] Structured JSON logs with PII suppression; correlation IDs
- [ ] Metrics/alerts per `docs/slo-and-checklist.md`; dashboards
- [ ] X-Ray / OpenTelemetry traces
- [ ] Runbooks for webhook failures, SQS backlog, RDS pressure (link to `docs/runbooks.md`)

### CI/CD & SDK
- [x] OpenAPI generation stable in CI (Prisma generate first; proper typing; deterministic path)
- [x] OpenAPI breaking-change diff gate in CI
- [x] Publish `@convofi/api-sdk` on release tags to GitHub Packages
- [ ] Smoke tests in CI (org → usage event → `usage_daily` updated)
- [ ] Contract tests (Schemathesis/Dredd) against `openapi.json`

### Infrastructure (Terraform)
- [ ] Modules for VPC, RDS, Redis, ECR, ECS (api/webhooks/worker), ALB, WAF, ACM, Route53, SQS, S3, Cognito
- [ ] Remote state (S3 + DynamoDB), GitHub OIDC deploy role
- [ ] Parameter Store + Secrets Manager wiring (Twilio/Stripe/Cognito)
- [ ] CloudFront for web SPA (separate repo), Route53 records per env

### Auth & access control
- [x] Org/user/roles model in DB; permissions guard and scope enforcement (schema ready)
- [ ] Admin endpoints for invites and organization management

### Testing
- [ ] Unit tests for services and DTO validations
- [ ] E2E tests (Supertest) for auth, org scoping, idempotency, error shapes
- [ ] Webhook replay tests for Twilio/Stripe fixtures

### Local development
- [ ] `docker compose` for Postgres/Redis; `make dev` helpers
- [x] Seed script for dev org, users, channels, dummy data
- [ ] Prism mock server from `openapi.json` for frontend unblocked dev

### Documentation
- [ ] `.env.example` with all required vars; configuration validation on boot
- [ ] Developer guide for running API/worker locally; webhook tunneling (ngrok)
- [ ] SDK usage examples for web and mobile (auth, baseURL, realtime)

---

## 🎉 Recent Completions

### Database Schema & Migrations ✅
- **Complete multi-tenant schema** with all domain tables implemented
- **Channels & Calls** - Full telephony lifecycle management with state tracking
- **Reviews & Attachments** - Customer feedback and media storage
- **Billing System** - Complete Stripe integration schema with usage tracking
- **Voicemail & Erasure** - Voice message handling and GDPR compliance
- **Webhook & Event System** - Durable event processing infrastructure
- **Indexes & Constraints** - Production-ready performance and data integrity
- **Seed Scripts** - Development data for testing

### API Endpoints ✅
- **Cursor Pagination** - Implemented across all list endpoints with base64 cursors
- **Metrics Dashboard** - `/v1/orgs/me/metrics` with comprehensive KPIs
- **Voicemail Management** - Full CRUD with pre-signed S3 URLs
- **Voice Integration** - Twilio Access Token and TwiML handlers
- **Phone Provisioning** - Number search, purchase, and BYO connection
- **Enhanced Controllers** - Real database integration replacing placeholders

### Foundation Ready For ✅
- **Worker Implementation** - SQS consumer schema and patterns ready
- **Webhook Processing** - Event persistence and idempotency structures
- **Billing Automation** - Usage tracking and Stripe webhook handling
- **Real-time Features** - Event outbox pattern for SSE/WebSocket
- **Multi-tenant Scaling** - All tables properly indexed and constrained 