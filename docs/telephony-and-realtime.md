## Telephony and Realtime (Twilio Voice + Messaging)

### Goals
- Show inbound calls and messages in realtime to web and mobile
- Let agents answer calls from web/mobile (Twilio Client)
- Keep UI in sync via status callbacks and a lightweight realtime stream
- See also: [Frontend React Calling Guide](./frontend-calling-guide.md) for using the SDK and APIs from the web app.

### Number provisioning & channels
- Per organization:
  - Twilio Subaccount (recommended) or BYO credentials
  - Messaging Service (SMS) and one or more phone numbers
  - `channels` rows: `{ type: SMS|VOICE, external_id: "+15551234567" }`
  - Secrets in AWS Secrets Manager referenced by `credentialsRef`

### Inbound voice flow
1) PSTN caller dials org number (To=E.164)
2) Twilio hits `POST /v1/webhooks/twilio/voice` with CallSid
3) Backend determines `organization_id` from number → writes `calls`
4) Respond TwiML to enqueue caller into `org-{orgId}-voice` queue
5) Broadcast `incoming_call` event to org via realtime stream (SSE/WS)

TwiML (inbound enqueue)
```xml
<Response>
  <Say>Please hold while we connect you.</Say>
  <Enqueue waitUrl="https://api.convofi.com/v1/voice/queue-wait">org-{orgId}-voice</Enqueue>
</Response>
```

### Agent answering flow
- Agents authenticate and register a Twilio Client identity using a short-lived access token
- One agent claims, then answers; we dial the agent’s Client and bridge to the queue

Endpoints
- `GET /v1/voice/token` → returns Twilio Voice Access Token for identity `client:org-{orgId}-user-{userId}`
- `POST /v1/calls/:sid/claim` → reserves call for an agent (short TTL lock)
- `POST /v1/calls/:sid/answer` → initiates call to agent Client; TwiML bridges to queue
- `POST /v1/calls/:sid/release` → releases reservation

TwiML (bridge when agent answers)
```xml
<Response>
  <Dial record="record-from-answer">
    <Queue>org-{orgId}-voice</Queue>
  </Dial>
</Response>
```

### Status callbacks and updates
- Twilio status callbacks → `POST /v1/webhooks/twilio/status`
- Update `calls` state transitions: `queued → ringing → in_progress → completed|missed|failed`
- Emit realtime events: `call_updated`, `call_ended`

### Realtime transport
- Phase 1: Server-Sent Events endpoint `GET /v1/realtime/stream` (per org)
- Phase 2: WebSocket service with Redis pub/sub for multi-instance fanout
- Events are org-scoped and filtered by user permissions

### SMS messaging
- Inbound SMS → `POST /v1/webhooks/twilio/sms` → validate signature → enqueue → worker writes `messages`
- Outbound SMS → `POST /v1/messages` → send via Messaging Service SID, persist and emit `message_created`

### Mobile specifics
- Twilio Voice push (VoIP) integration for iOS (CallKit) and FCM for Android so agents can answer in background
- App subscribes to SSE/WS for call/message events; falls back to polling if needed

### Schema touchpoints (calls)
- `calls` additions:
  - `state` enum: queued|ringing|in_progress|completed|missed|failed
  - `queue` (string)
  - `claimed_by_user_id` (nullable), `claimed_at`
  - `answered_by_user_id` (nullable), `answered_at`, `bridged_at`, `ended_at`
  - `external_id` = Twilio CallSid (unique per org)
- Indexes: `(organization_id, state, created_at)` and `(organization_id, created_at)`

### Operational notes
- Idempotency on webhooks using CallSid/MessageSid
- Retry with backoff; DLQs for failures
- Recording disclosures configurable per org/location; recordings to S3 with lifecycle
- A2P 10DLC/toll-free verification processes tracked per org (backgrounded)

### Open items to implement (tracked in backlog)
- Voice token minting service and endpoint
- Claim/answer/release endpoints and reservation locking
- SSE endpoint and minimal event broker; WS upgrade later
- TwiML handlers: inbound enqueue and agent bridge
- Mobile VoIP push setup (VoIP certificates, APNs tokens) 

### Voicemail fallback flow
- When call remains unclaimed/unanswered beyond `VOICEMAIL_MAX_WAIT_SECONDS`, redirect to voicemail handler

TwiML (voicemail)
```xml
<Response>
  <Say>Please leave a message after the tone.</Say>
  <Record maxLength="120" playBeep="true" action="https://api.convofi.com/v1/voice/voicemail-complete" recordingStatusCallback="https://api.convofi.com/v1/webhooks/twilio/status"/>
  <Say>We did not receive a recording.</Say>
</Response>
```

- On `voicemail-complete`, API links recording to `calls`/`contacts`, emits `voicemail_created`, and returns 200
- Worker copies Twilio recording to S3 under `voicemail/` prefix and stores `voicemails` row 