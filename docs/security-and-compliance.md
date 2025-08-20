## Security and Compliance

### Identity and access
- Amazon Cognito User Pools for authentication; short-lived access tokens + refresh
- API validates JWTs and derives `organization_id` per request
- Least-privilege IAM roles for ECS tasks; no long-lived user credentials in CI

### Data protection
- Encryption at rest: RDS, S3, and Secrets Manager with KMS CMKs per environment
- Encryption in transit: TLS everywhere (ACM certs on ALB/CloudFront)
- Secrets only in Secrets Manager; fetch at runtime

### Network security
- Private subnets for ECS tasks and RDS/Redis; public only for ALB/CloudFront
- WAF managed rules + rate limiting at ALB/CloudFront
- Security Groups with minimal ingress/egress

### TCPA/GDPR considerations
- Consent logging per contact/channel; handle STOP/START/HELP keywords
- Recording disclosures configurable per location; store audit evidence
- Right to access/delete: deletions are logical where needed, physical if requested
- Data retention policies documented; recordings retained ≥1 year and tiered thereafter

### Event handling and reliability
- Idempotency keys for POSTs and webhooks to prevent duplicates
- SQS retries with backoff; DLQs with alarms; outbox pattern for cross-service events

### Observability
- Centralized logs in CloudWatch; structured JSON; PII suppression where feasible
- X-Ray / OpenTelemetry traces sampled; dashboards per environment

### Vulnerability management
- Base images updated regularly; Dependabot/Renovate for dependencies
- ECR image scanning; periodic runtime scans; GuardDuty and Inspector enabled

### Access governance
- SSO for AWS console and GitHub; least-privilege roles
- CI uses GitHub OIDC to assume role; no static keys 

### Telephony-specific controls
- Validate Twilio request signatures on all webhooks; reject mismatches and log
- Idempotency keys based on CallSid/MessageSid for webhook processing
- A2P 10DLC/toll-free verification managed per org; throttle messaging until approved
- Recording disclosure: configurable per org; disclose before connecting and log consent
- Retention: recordings ≥1 year with S3 lifecycle tiering; documented restore procedure 

### Data deletion (Right to Erasure)
- Supported subjects: contacts (per-tenant), entire organization (admin-only)
- Process: asynchronous erasure with grace period (default 24h) → redact/delete PII and S3 artifacts
- Scope:
  - Delete: `contacts`, `attachments` for subject, `voicemails` recordings/transcripts
  - Redact: `messages.text`, `calls.transcription`, `reviews.message/reply`
  - Keep: aggregate metrics (counts, durations) without PII
- Audit: `erasure_requests` and `erasure_events` maintained for compliance
- SLA: aim < 24h completion; notify requester on completion

### Voicemail PII
- Treat voicemails as PII; encryption at rest (S3+KMS), access via pre-signed URLs, retention ≥ 1 year
- Recording disclosure message played before recording; logged per call 