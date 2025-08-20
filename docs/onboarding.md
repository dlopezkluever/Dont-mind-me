# Onboarding Guide

This guide describes the end-to-end flow to onboard a new paying customer using API-only steps, including org creation and attaching phone numbers.

## 1) User sign-in
- The user signs up/signs in through Cognito and obtains a JWT (access token).
- All API calls below require `Authorization: Bearer <JWT>`.

## 2) Create the organization (optionally with initial number)
POST /v1/orgs
Body:
{
  "name": "Acme Plumbing",
  "phoneNumber": "+14155550123"
}
Notes:
- The caller is upserted as a User and becomes `owner` of the new org.
- If `phoneNumber` is provided, voice+sms Channels are created immediately.

## 3) Attach additional numbers (after purchase or port)
Single number:
POST /v1/orgs/:orgId/channels/phone/provision
Body:
{
  "phoneNumber": "+14155550124",
  "friendlyName": "Main Line 2"
}

Multiple numbers:
POST /v1/orgs/:orgId/channels/phone/bulk-provision
Body:
{
  "phoneNumbers": ["+14155550124", "+14155550125"]
}

List numbers:
GET /v1/orgs/:orgId/channels/phone?type=voice|sms&status=active|inactive|all

## 4) Configure Twilio number webhooks
For each number in Twilio:
- A Call Comes In (Voice): https://<PUBLIC_HOST>/v1/voice/inbound-twiml
- Status Callback: https://<PUBLIC_HOST>/v1/webhooks/twilio/status

Required env in API:
- PUBLIC_WEBHOOK_BASE=https://<PUBLIC_HOST>
- TWILIO_AUTH_TOKEN=<from Twilio>

## 5) How inbound calls are routed and tracked
- Twilio requests `GET /v1/voice/inbound-twiml` with `From`, `To`, `CallSid`.
- The API resolves the org by `To` (must match a voice Channel), upserts a Call immediately with `state=queued`, and returns TwiML that enqueues to `org-{orgId}-voice`.
- Twilio status callbacks update the call state to `ringing`, `in_progress`, `completed`, `missed`, or `failed`.

## 6) SDK
- Version: @convofi/api-sdk@1.2.0
- Install: `npm install @convofi/api-sdk@1.2.0`
- Contains typed clients for org creation and phone provisioning endpoints.

## 7) Notes / Next steps
- To integrate real Twilio number search/purchase, replace the TODOs in PhoneProvisioningController with Twilio SDK calls and auto-configure webhooks per number.
- Optional: add BYO credentials validation and secure storage (AWS Secrets Manager) for ported numbers.

