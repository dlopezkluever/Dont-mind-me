# Twilio App Configuration for Organization-Specific Calling

## Changes Made

Updated the `/voice/outbound-twiml` endpoint to accept `orgId` from query parameters in addition to headers. This allows Twilio to pass the organization ID when requesting TwiML instructions.

### Code Changes:
- Modified `voice.controller.ts` to accept `@Query('orgId')` parameter
- Falls back: uses header first (for frontend calls), then query param (for Twilio calls)

## Required Twilio Configuration

After deploying these changes, update your TwiML App in Twilio:

1. **Go to Twilio Console** > Voice > TwiML > TwiML Apps
2. **Find your TwiML App** (the one with SID starting with `AP...`)
3. **Update the Voice Request URL** to include the organization ID:

   **From:**
   ```
   https://api.convofi.com/v1/voice/outbound-twiml
   ```

   **To:**
   ```
   https://api.convofi.com/v1/voice/outbound-twiml?orgId=57bfd7dd-a081-48b1-bba5-5017c2fb4288
   ```

4. **Keep the method as GET**
5. **Save the TwiML App**

## How It Works

1. **Frontend makes call** → Sends org ID in header → Backend uses org-specific callerId
2. **Twilio requests TwiML** → Sends org ID in query param → Backend uses org-specific callerId
3. **Incoming calls** → Still work the same (use queue based on org ID)

## Testing

After deployment and configuration:

1. Test outbound calling from the frontend
2. Verify the correct caller ID is used (the one stored in AWS Secrets Manager)
3. Test incoming calls still work (they should be unaffected)

## AWS Secrets Required

Ensure these secrets exist for the organization:
- `convofi-{env}/twilio/{orgId}/accountSid`
- `convofi-{env}/twilio/{orgId}/apiKeySid`
- `convofi-{env}/twilio/{orgId}/apiKeySecret`
- `convofi-{env}/twilio/{orgId}/authToken`
- `convofi-{env}/twilio/{orgId}/appSid` - The TwiML App SID
- `convofi-{env}/twilio/{orgId}/callerId` - Valid phone number in E.164 format

## Multiple Organizations

For multiple organizations, you have two options:

### Option 1: Shared TwiML App (Not Recommended)
- Can't include orgId in URL (Twilio only allows one URL per app)
- Would need to identify org by other means (like the From number)

### Option 2: Separate TwiML App per Organization (Recommended)
- Create a TwiML App for each organization
- Each app has its own URL with the org ID: `?orgId={specific-org-id}`
- Store each app's SID in that org's secrets: `convofi-{env}/twilio/{orgId}/appSid`

This ensures complete isolation between organizations and proper caller ID management.