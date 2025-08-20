## SLOs and Go-live Checklist

### SLOs (initial)
- API availability: 99.9% monthly
- P95 API latency: < 300 ms for read endpoints
- Message ingest to inbox visible: < 3 seconds P95
- Call ring-to-agent notification: < 2 seconds P95

### Alerts
- API 5xx > 1% for 5 minutes
- SQS DLQ message count > 0
- RDS CPU > 70% for 15 minutes; connections > 80% of max

### Go-live checklist
- [ ] Route 53 and ACM verified; HTTPS enforced
- [ ] RDS backups (PITR) enabled; restore tested in staging
- [ ] S3 lifecycle for recordings configured (≥1 year retention)
- [ ] Cognito email templates reviewed; password policies set
- [ ] Twilio webhooks pointing to API; signature validation confirmed
- [ ] Stripe products/prices created; webhook secret configured; test charge succeeded
- [ ] CloudWatch alarms created; dashboard present; runbooks linked
- [ ] OpenAPI published; SDK consumed by web/mobile
- [ ] Rate limits configured; WAF rules enabled 