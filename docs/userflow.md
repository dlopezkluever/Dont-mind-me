## Convofi User Flows

This document outlines the initial end-to-end flows for business users and how the backend processes data.

### 1) Sign up, create org, invite teammates
- User signs up via Cognito Hosted UI
- API exchanges tokens, creates `users` row if new
- User creates an Organization → becomes `organization_users` admin
- Admin invites teammates (email invite → Cognito sign-up) → `organization_users` rows

Backend
- Validate Cognito JWT on each request
- Scope all queries by `organization_id`

### 2) Connect channels (Twilio SMS/Voice; others later)
- Admin provisions/links a phone number (Twilio) in the UI
- API stores a `channels` row: `{ type: SMS|VOICE, external_id: E164 }`
- Webhook URLs are configured in Twilio pointing to `POST /v1/webhooks/twilio/*`

Backend
- Inbound webhook → signature validation → enqueue to SQS `webhooks-inbound`
- Worker normalizes payload, upserts `contacts` and writes `messages`/`calls`

### 3) Unified inbox: view and reply to a message
- User opens inbox → frontend calls `GET /v1/messages?contactId=...` (cursor paginated)
- User types a reply → `POST /v1/messages` with `{ contactId, text }`

Backend
- Validates org scope and rate limits
- Sends via Twilio (SMS) and persists `messages`
- Publishes outbox event for realtime fanout (future WebSocket/SSE)

### 4) Call logging and transcription
- Inbound or outbound call occurs → Twilio hits webhook with call SID
- Worker writes `calls` row with metadata and `recording_url` (when available)
- Transcription job (async) updates `calls.transcription`

Frontend
- `GET /v1/calls?contactId=...` displays call list; click-through shows details

### 5) Review management (Google Reviews)
- Google webhook delivers a new review → webhook → SQS → worker writes `reviews`
- User replies in UI → `POST /v1/reviews/reply`

Backend
- Sends reply via provider API; updates `reviews.reply`

### 6) Contacts and consent
- Add/edit contact in UI → `POST/PUT /v1/contacts`
- Consent captured per channel (STOP/START/HELP keywords handled)

Backend
- Logs consent events; enforces messaging policies per TCPA/GDPR

### 7) Org metrics
- Dashboard calls `GET /v1/orgs/me/metrics`
- Returns counts: texts today, missed calls, contacts created, reviews this week

### Error handling patterns
- Webhook handlers: acknowledge immediately, process async, retry with backoff, DLQ alerts
- API: idempotency keys for POSTs; 429 on rate limits; structured error responses

### Non-goals (MVP)
- Advanced automations and complex IVR
- Full multi-location with number pooling
- Real-time WebSockets (SSE or WS planned for phase 2) 

### 8) Inbound call: claim and answer from web/mobile
- Caller dials org number → inbound voice webhook received
- System writes `calls` (state=queued) and enqueues caller into `org-{orgId}-voice`
- Realtime event `incoming_call` broadcasts to org subscribers
- Agent clicks Claim → `POST /v1/calls/:sid/claim` (locks the call)
- Agent clicks Answer → `POST /v1/calls/:sid/answer`; backend dials agent Client and bridges to queue
- Status callbacks update UI via `call_updated` and `call_ended`
- If timeout or decline, reservation released and another agent may answer 

### 9) Voicemail fallback
- If no agent answers within N seconds, system plays disclosure and records voicemail
- Worker saves recording to S3 and creates `voicemails` row; realtime event `voicemail_created`
- User sees unread voicemail in inbox; can play and mark listened

### 10) Data deletion (Right to Erasure)
- Admin selects a contact → clicks Delete (erasure) → confirm → API returns 202 and enqueues `erasure_requests`
- Within grace window, admin may cancel; after window, worker redacts/deletes data and closes request
- Admin can view request status and audit trail 