## Billing and Payments

### Strategy
- Processor: Stripe Billing (cards to start), Customer Portal enabled
- Model: Subscription + metered usage for overages
- Base plan (from PRD): $199/mo includes 1,500 SMS and 1,500 call minutes, 1 local number, all features
- Overage: $0.009/SMS, $0.018/min; Add-ons: $10/extra number, $50/extra location
- Trials/coupons optional (Stripe promotions), proration on upgrade/downgrade

### Customer lifecycle
1) Organization created → create Stripe Customer; attach default payment method
2) Start subscription to Standard plan (optionally with trial)
3) Each day/hour, report metered usage to Stripe (SMS sent, call minutes)
4) On invoice finalized → Stripe charges payment method; we receive webhook for status
5) Failed payments (dunning) handled by Stripe; we degrade service if subscription past_due/canceled

### Usage metering
- Counters derived from our DB (authoritative):
  - SMS units: count of outbound messages billed to carriers
  - Call minutes: sum of rounded-up minutes for answered call legs billed
- Aggregation: `usage_daily` table per org/day; async worker sends usage records to Stripe
- Idempotency: usage record keys `org-{orgId}-{yyyymmdd}-{meter}`; retries safe

### Endpoints (backend)
- `POST /v1/billing/checkout-session` → optional checkout if using Stripe Checkout for first payment
- `GET /v1/billing/portal` → returns Customer Portal URL
- `GET /v1/billing/subscription` → current plan, status, period end, usage
- Webhook: `POST /v1/webhooks/stripe` → handles `customer.created`, `customer.subscription.*`, `invoice.*`, `payment_intent.*`

### Infra & secrets
- Secrets Manager keys: `stripe/apiKey`, `stripe/webhookSecret`
- SQS queue `billing-usage` for decoupled usage publishing (producer: outbox/cron; consumer: stripe-usage worker)

### UI flows
- Admin opens Billing → see plan, usage bars, next invoice estimate
- Change plan/add-ons via Portal; immediate proration
- Download invoices and update card via Portal

### Failure handling
- Subscription `past_due`: warn in app; send email; soft-degrade (rate limit outbound)
- `canceled`: disable outbound; keep inbound; allow grace reactivation
- Refunds/credits: admin tool to apply `customer_balance` or credit invoice item

### Taxes & invoices
- Enable Stripe Tax; collect business address and tax ID; show tax lines on invoices
- Legal docs and refunds policy linked from invoice footer

### Data model (summary)
- `billing_customers`: organization_id, stripe_customer_id
- `billing_subscriptions`: organization_id, stripe_subscription_id, plan, status, current_period_start, current_period_end
- `billing_invoices`: stripe_invoice_id, organization_id, amount_due, status, period_start, period_end
- `usage_daily`: organization_id, day, sms_count, call_seconds, reported_to_stripe_at
- `entitlements` (optional cache): included_sms, included_minutes, numbers_limit, locations_limit

### Reporting
- Dashboard: MTD usage and projected overages
- Alerts when usage crosses 80% of included amounts 