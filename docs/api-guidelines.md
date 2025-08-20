## API Guidelines

### Versioning
- Base path `/v1` (backwards-compatible changes allowed within minor releases)
- Breaking changes require new version path `/v2` and SDK major bump

### Auth
- Bearer JWT from Amazon Cognito; short-lived access + refresh
- Every request scoped to a single organization; server derives `organization_id`

### Pagination
- Cursor-based pagination for lists
  - Request: `?limit=50&cursor=<opaque>`
  - Response: `{ items: [...], nextCursor: "..." }`

### Errors
- JSON error envelope
```json
{ "error": { "code": "STRING", "message": "Human readable", "details": {...}, "requestId": "uuid" } }
```
- 400 validation, 401 unauth, 403 forbidden, 404 not found, 409 conflict, 422 semantic, 429 rate limit, 5xx server

### Idempotency
- Public POST endpoints accept `Idempotency-Key` header
- Server stores hash in `idempotency_keys` per org; safe to retry

### Rate limiting
- Token bucket per org and per user; `X-RateLimit-*` headers exposed
- Hard limits protect provider quotas (Twilio/Stripe/Google)

### Webhooks
- Validate signatures (Twilio/Stripe/Google)
- Respond quickly (200 <= 2s), enqueue payload to SQS
- Idempotency by provider SID/ID

### Realtime events
- SSE endpoint `GET /v1/realtime/stream`
- Server emits named events with JSON payloads; clients reconnect with `Last-Event-ID`

### OpenAPI and SDK
- OpenAPI JSON generated on backend build
- Breaking-change diff in CI blocks merges unless version bumped
- SDK (`@convofi/api-sdk`) published on release tags; frontends pin versions 

### Delete semantics
- Destructive operations that remove PII are asynchronous
- Return `202 Accepted` with `{ requestId }`; provide `GET /v1/erasure/:requestId` for status
- Non-erasure soft-deletes may return 200 with `deleted_at` set

### Media access
- Audio and attachments are served via pre-signed S3 URLs with short TTLs; never return raw S3 keys 