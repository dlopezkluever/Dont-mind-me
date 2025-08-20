## Convofi Data Schema

This captures the initial multi-tenant schema and constraints we will implement in Postgres (RDS) via Prisma migrations.

### Tenancy model
- Every domain table includes `organization_id` (UUID).
- All cross-entity relationships are tenant-safe using composite foreign keys:
  - Example: `messages(organization_id, contact_id)` → `contacts(organization_id, id)`
- Unique constraints are scoped by organization to prevent cross-tenant leakage.

### Core entities
- **organizations**: id, name, status, created_at, updated_at
- **users**: id, email, cognito_sub, created_at, updated_at
- **organization_users**: organization_id, user_id, role
- **contacts**: id, organization_id, name, phone, email, social_handle, notes, created_at, updated_at
- **channels**: id, organization_id, type (sms|voice|fb|ig), external_id (e.g., E.164 or page id), credentials_ref
- **messages**: id, organization_id, contact_id, channel_id?, source, direction, text, metadata, created_at
- **attachments**: id, message_id, url, mime_type, size_bytes
- **calls**: id, organization_id, contact_id, channel_id?, from_number, to_number, direction, duration_sec, recording_url, transcription, external_id, metadata, created_at
- **reviews**: id, organization_id, contact_id?, source, stars, message, reply, external_id, metadata, created_at
- **webhook_events**: id, organization_id, provider, event_type, external_id, payload, received_at, processed_at, status
- **event_outbox**: id, organization_id, aggregate_type, aggregate_id, event_type, payload, status, dedupe_key, created_at, sent_at
- **idempotency_keys**: id, organization_id, key, request_hash, created_at

### Relationships (tenant-safe)
- `organization_users.organization_id` → `organizations.id`
- `organization_users.user_id` → `users.id`
- `contacts.organization_id` → `organizations.id`
- `channels.organization_id` → `organizations.id`
- `messages.(organization_id, contact_id)` → `contacts.(organization_id, id)`
- `messages.(organization_id, channel_id)` → `channels.(organization_id, id)` (nullable)
- `calls.(organization_id, contact_id)` → `contacts.(organization_id, id)`
- `calls.(organization_id, channel_id)` → `channels.(organization_id, id)` (nullable)
- `reviews.(organization_id, contact_id)` → `contacts.(organization_id, id)` (nullable)

### Uniques and indexes
- Per-tenant uniques:
  - `contacts(organization_id, phone)` (nullable unique handled at application level)
  - `contacts(organization_id, email)` (nullable unique)
  - `channels(organization_id, type, external_id)`
  - `calls(organization_id, external_id)`
  - `reviews(organization_id, source, external_id)`
  - `event_outbox(organization_id, dedupe_key)`
  - `idempotency_keys(organization_id, key)`
- Performance indexes:
  - `messages(organization_id, created_at)`
  - `messages(organization_id, contact_id, created_at)`
  - `calls(organization_id, contact_id, created_at)`
  - `reviews(organization_id, created_at)`
  - GIN on `messages.metadata`, `reviews.metadata`

### Partitions (later, when volume grows)
- Time-based partitioning by month for `messages`, `calls`, and `webhook_events`.
- Use BRIN indexes on `(organization_id, created_at)` for large partitions.

### Data retention & encryption
- S3 recordings retained indefinitely with lifecycle tiers: Intelligent-Tiering after 30d, Deep Archive after 365d (restore on demand).
- RDS and S3 encrypted with KMS CMKs; Secrets in AWS Secrets Manager.

### RLS (optional, after MVP)
- Enable Row Level Security per table and set `app.current_org_id` per connection.
- Policy predicate: `organization_id = current_setting('app.current_org_id', true)::uuid`.

### DTOs (API response shapes)
- Contact: `{ id, name, phone, email, socialHandle, notes, createdAt }`
- Message: `{ id, source, direction, contactId, text, attachments[], metadata, createdAt }`
- Call: `{ id, contactId, direction, durationSec, recordingUrl, transcription, createdAt }`
- Review: `{ id, source, stars, contactId?, message, reply?, createdAt }`

### Validation rules
- `reviews.stars` must be 1..5 (DB CHECK constraint)
- `messages.text` non-empty; attachments validate `mime_type` and `size_bytes`
- `contacts.phone` normalized E.164; email RFC validation at application layer

### Eventing
- Webhook ingestion writes raw `webhook_events` and normalizes into domain tables
- Outbox events (`event_outbox`) published by workers; idempotent consumers respect `dedupe_key` 

## Telephony schema additions

### Enums
- `CallState = queued | ringing | in_progress | completed | missed | failed`

### calls table additions
- `state CallState NOT NULL DEFAULT 'queued'`
- `queue TEXT` (e.g., `org-{orgId}-voice`)
- `claimed_by_user_id UUID NULL` (FK to `users.id`, same org enforced at application or via composite FK with org link)
- `claimed_at TIMESTAMPTZ NULL`
- `answered_by_user_id UUID NULL`
- `answered_at TIMESTAMPTZ NULL`
- `bridged_at TIMESTAMPTZ NULL`
- `ended_at TIMESTAMPTZ NULL`

### Indexes
- `CREATE INDEX calls_org_state_created_idx ON calls (organization_id, state, created_at);`

### Webhooks and idempotency keys
- Use `external_id` (Twilio CallSid/MessageSid) as org-scoped unique for deduplication

### Example migration (raw SQL sketch)
```sql
ALTER TYPE direction ADD VALUE IF NOT EXISTS 'INBOUND';
ALTER TYPE direction ADD VALUE IF NOT EXISTS 'OUTBOUND';

DO $$ BEGIN
  CREATE TYPE call_state AS ENUM ('queued','ringing','in_progress','completed','missed','failed');
EXCEPTION WHEN duplicate_object THEN null; END $$;

ALTER TABLE calls
  ADD COLUMN IF NOT EXISTS state call_state NOT NULL DEFAULT 'queued',
  ADD COLUMN IF NOT EXISTS queue text,
  ADD COLUMN IF NOT EXISTS claimed_by_user_id uuid,
  ADD COLUMN IF NOT EXISTS claimed_at timestamptz,
  ADD COLUMN IF NOT EXISTS answered_by_user_id uuid,
  ADD COLUMN IF NOT EXISTS answered_at timestamptz,
  ADD COLUMN IF NOT EXISTS bridged_at timestamptz,
  ADD COLUMN IF NOT EXISTS ended_at timestamptz;

CREATE INDEX IF NOT EXISTS calls_org_state_created_idx ON calls (organization_id, state, created_at);
``` 

## Billing schema additions
- `billing_customers` (organization_id FK, stripe_customer_id unique)
- `billing_subscriptions` (organization_id FK, stripe_subscription_id unique, plan, status, period_start, period_end)
- `billing_invoices` (stripe_invoice_id PK, organization_id FK, amount_due, status, period_start, period_end)
- `usage_daily` (organization_id FK, day DATE, sms_count INT, call_seconds INT, reported_to_stripe_at TIMESTAMPTZ)
- Optional `entitlements` cache per org with included amounts and add-on limits

### Indexes
- `billing_subscriptions(organization_id)`
- `billing_invoices(organization_id, period_start)`
- `usage_daily(organization_id, day)` 

## Billing tables (detailed)

### plans
- `id uuid pk`
- `name text not null`
- `stripe_price_id text not null unique`
- `included_sms int not null default 1500`
- `included_call_seconds int not null default 90000` -- 1,500 minutes
- `numbers_included int not null default 1`
- `locations_included int not null default 1`
- `overage_sms_cents int not null default 9`  -- $0.009
- `overage_call_minute_cents int not null default 18` -- $0.018

### billing_customers
- `organization_id uuid pk fk organizations(id)`
- `stripe_customer_id text not null unique`

### billing_subscriptions
- `organization_id uuid pk fk organizations(id)`
- `stripe_subscription_id text not null unique`
- `plan_id uuid null fk plans(id)`
- `status text not null` -- trialing|active|past_due|canceled|incomplete
- `current_period_start timestamptz not null`
- `current_period_end timestamptz not null`
- `cancel_at timestamptz null`, `canceled_at timestamptz null`

### billing_invoices
- `stripe_invoice_id text pk`
- `organization_id uuid not null fk organizations(id)`
- `amount_due_cents int not null`
- `status text not null` -- draft|open|paid|void|uncollectible
- `period_start timestamptz not null`, `period_end timestamptz not null`

### usage_daily
- `organization_id uuid not null fk organizations(id)`
- `day date not null`
- `sms_count int not null default 0`
- `call_seconds int not null default 0`
- `reported_to_stripe_at timestamptz null`
- PK: `(organization_id, day)`
- Indexes: `(organization_id, day)`

### usage_events (staging for idempotent increments)
- `id uuid pk`
- `organization_id uuid not null fk organizations(id)`
- `meter text not null` -- sms_unit|call_minute
- `amount int not null` -- units for sms, seconds for call
- `event_key text not null unique` -- e.g., messageSid or callSid-leg
- `occurred_at timestamptz not null`
- Indexes: `(organization_id, occurred_at)`

### Constraints
- Check: `reviews.stars` between 1 and 5
- Check: `sms_count >= 0`, `call_seconds >= 0` 

## Voicemail tables
- `voicemails`
  - `id uuid pk`
  - `organization_id uuid not null fk organizations(id)`
  - `call_id uuid null fk calls(id)`
  - `contact_id uuid null fk contacts(id)`
  - `channel_id uuid null fk channels(id)`
  - `recording_url text not null`  -- S3 URL (pre-signed at access time)
  - `transcription text null`
  - `duration_sec int null`
  - `is_listened boolean not null default false`
  - `created_at timestamptz not null default now()`
  - Indexes: `(organization_id, created_at)`, `(organization_id, is_listened, created_at)`

## Data deletion (erasure) tables
- `erasure_requests`
  - `id uuid pk`
  - `organization_id uuid not null fk organizations(id)`
  - `subject_type text not null` -- contact|organization
  - `subject_id uuid not null`
  - `status text not null default 'queued'` -- queued|processing|completed|canceled|failed
  - `requested_by_user_id uuid not null fk users(id)`
  - `grace_until timestamptz null`
  - `created_at timestamptz not null default now()`
  - `processed_at timestamptz null`
  - Indexes: `(organization_id, status, created_at)`
- `erasure_events`
  - `id uuid pk`
  - `erasure_request_id uuid fk erasure_requests(id)`
  - `entity text not null` -- table name
  - `entity_id uuid null`
  - `action text not null` -- redacted|deleted
  - `info jsonb null`
  - `created_at timestamptz not null default now()`

## Redaction pattern
- On erasure, replace PII fields:
  - `contacts`: name/phone/email/social_handle/notes → null; optionally delete row
  - `messages.text`, `calls.transcription`, `reviews.message`, `reviews.reply` → `[redacted]`
- Keep aggregate metrics intact.

## Optional soft-delete
- Add `deleted_at timestamptz null` to selected tables (`contacts`, `messages`, `calls`, `reviews`) for reversible deletion in non-erasure cases. 