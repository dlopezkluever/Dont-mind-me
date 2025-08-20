# Using Convofi SDK in a React app to Make and Receive Calls

This guide explains how a React frontend can integrate with the Convofi API and SDK to:
- Initialize the API client
- Authenticate requests
- Obtain a Twilio Voice access token
- Initialize the Twilio Voice client in the browser
- Make outbound calls
- Receive/answer inbound calls
- Listen for realtime call events (SSE)
- Manage call lifecycle (claim/answer/release)

References (from this repo):
- SDK: packages/api-sdk (ConvofiApiClient, VoiceService, CallsService, RealtimeService)
- API endpoints: apps/api/src/modules/voice/voice.controller.ts, calls/calls.controller.ts, realtime/realtime.controller.ts
- Example Twilio usage: test-voice.html
- Architecture notes: docs/telephony-and-realtime.md

## Prerequisites
- Backend reachable from the browser over HTTPS.
- Auth: Frontend must send a Bearer token recognized by the API (Cognito JWT; see BearerAuthGuard in the API). You will also pass your Organization ID via header.
- Twilio credentials must be configured per org in AWS Secrets Manager or via env fallback:
  - Per-org Secrets Manager layout (see SecretsService):
    - ${TWILIO_SECRETS_PREFIX || `${PROJECT}-${ENVIRONMENT}`/twilio}/{orgId}/accountSid
    - ${TWILIO_SECRETS_PREFIX || `${PROJECT}-${ENVIRONMENT}`/twilio}/{orgId}/apiKeySid
    - ${TWILIO_SECRETS_PREFIX || `${PROJECT}-${ENVIRONMENT}`/twilio}/{orgId}/apiKeySecret
    - Optional: {orgId}/authToken, {orgId}/appSid, {orgId}/callerId
  - Env fallbacks supported: TWILIO_ACCOUNT_SID, TWILIO_API_KEY, TWILIO_API_SECRET, optional TWILIO_APP_SID, TWILIO_CALLER_ID
- A Voice-capable phone number provisioned or connected to your org (see PhoneProvisioningController notes in voice.controller.ts).
- Browser mic permission allowed; CSP permits loading the Twilio SDK script.

## Install the SDK in your React app

If your React app lives in a different repository, publish or link the SDK (packages/api-sdk). If it’s in a monorepo, you can import directly.

Example install (if published):
- npm install @convofi/api-sdk
- or yarn add @convofi/api-sdk

Then import:
- import { ConvofiApiClient } from '@convofi/api-sdk'

If you’re consuming locally via relative path or workspace, configure your package manager accordingly.

## Initialize the API client

Create a singleton client configured with your API base URL, Authorization, and Org headers. The API extracts org from either `x-organization-id` or `x-org-id` (see OrgId decorator).

Example client factory (Cognito in browser):

```
import { ConvofiApiClient } from '@convofi/api-sdk';

export function createApiClient(getIdToken, getOrgId) {
  return new ConvofiApiClient({
    BASE: process.env.REACT_APP_API_BASE || 'https://api.convofi.com',
    TOKEN: async () => `Bearer ${await getIdToken()}`,
    HEADERS: async () => ({
      'X-Organization-Id': String(await getOrgId() || ''),
    }),
  });
}
```

- TOKEN: Provide Cognito IdToken as `Bearer <jwt>`.
- Org header: Prefer `X-Organization-Id` (API also accepts `X-Org-Id`).

Usage in app:

```
const api = createApiClient(async () => auth.getIdToken());
```

Notes:
- TOKEN in the SDK config is used as Authorization header. Prefix with "Bearer ".
- If your API expects an Org ID header or claim, provide it as needed.

## Obtain a Twilio Voice Access Token

Endpoint: GET /v1/voice/token (requires Authorization and org header)
- Returns: { token, identity, expires }
- Server logic: VoiceController pulls per-org Twilio creds from Secrets Manager using your org header, falling back to TWILIO_* env vars if per-org secrets are missing.

Using the SDK:

```
const { token, identity, expires } = await api.voice.voiceControllerGetToken();
```

Ensure your API client is sending `X-Organization-Id` so token minting can use your org’s Twilio keys.

If you prefer a raw fetch, call `${BASE}/v1/voice/token` with Authorization: Bearer …

## Initialize Twilio Voice client in React

Twilio has two major browser clients you might encounter:
- Twilio Client v2: `Twilio.Device.create(token)`
- Twilio Client v1: `Twilio.Device.setup(token)`

We recommend v2 when available. Load the Twilio script at runtime similar to test-voice.html, trying v2 first and falling back to legacy CDNs.

Dynamic loader (based on test-voice.html):

```
const sdkCandidates = [
  'https://sdk.twilio.com/js/client/v2/twilio.min.js',
  'https://media.twiliocdn.com/sdk/js/client/v1.13/twilio.min.js',
  'https://media.twiliocdn.com/sdk/js/voice/releases/2.7.3/twilio-voice.min.js',
];
export function loadTwilioSDK() {
  return new Promise((resolve, reject) => {
    const tryNext = (i) => {
      if (i >= sdkCandidates.length) return reject(new Error('Failed to load Twilio SDK'));
      const s = document.createElement('script');
      s.src = sdkCandidates[i];
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => tryNext(i + 1);
      document.head.appendChild(s);
    };
    tryNext(0);
  });
}
```

Minimal init (v2 preferred), with event handlers like test-voice.html:

```
// Load Twilio SDK once (e.g., in index.html or a dynamic <script>)
// https://sdk.twilio.com/js/client/v2/twilio.min.js

let device = null;

export async function initTwilioDevice(twilioToken) {
  // Create device
  device = await window.Twilio.Device.create(twilioToken, { logLevel: 1 });

  // Optional: pre-warm mic permission
  try { await device.audio.requestPermission(); } catch {}

  // Hook events
  device.on('ready', () => console.log('Device ready'));
  device.on('error', (e) => console.error('Twilio error', e));
  device.on('incoming', (conn) => {
    // TODO: surface incoming call UI in React
    console.log('Incoming call', conn.parameters);
  });
  device.on('connect', (conn) => console.log('Connected', conn.parameters));
  device.on('disconnect', () => console.log('Disconnected'));

  return device;
}
```

## Make an outbound call

Twilio Device requires TwiML to handle the call routing. Your backend provides outbound TwiML at GET /v1/voice/outbound-twiml with query params:
- To: destination E.164
- From: optional callerId

Caller ID selection order in backend (voice.controller.ts):
1) Explicit `From` query param (validated E.164)
2) Per-org Secrets Manager `callerId` (if present)
3) Env fallback `TWILIO_CALLER_ID`

When you call device.connect, pass parameters the TwiML expects (e.g., `{ To: '+15551234567' }`). Ensure your Twilio Application SID for the grant is configured to hit `/v1/voice/outbound-twiml`.

Example:

```
export async function placeCall(e164) {
  if (!device) throw new Error('Device not initialized');
  if (!/^\+[1-9]\d{7,19}$/.test(e164)) throw new Error('Invalid E.164');
  const connection = await device.connect({ To: e164 });
  return connection;
}
```

If your Twilio Application SID points to /v1/voice/outbound-twiml, the TwiML will:
- Dial the provided number with recording enabled
- Use configured callerId

See voice.controller.ts outboundTwiml for details.

## Receive and answer inbound calls

Inbound PSTN calls arrive to your Twilio number; backend TwiML enqueues them (inbound-twiml). Your agent UI can:
- Handle the Twilio Device `incoming` event and present Accept/Reject UI (as in test-voice.html)
- Optionally coordinate via Calls endpoints for claim/answer/release when implementing queues

In React, when you get ‘incoming’:

```
function onIncoming(conn) {
  // Display UI to accept/decline
  // Accept: conn.accept()
  // Reject: conn.reject()
}
```

If you’re implementing a queue where agents must claim a call first, use Calls API endpoints:
- POST /v1/calls/:sid/claim
- POST /v1/calls/:sid/answer
- POST /v1/calls/:sid/release

SDK usage:

```
await api.calls.callsControllerClaim({ sid });
await api.calls.callsControllerAnswer({ sid });
await api.calls.callsControllerRelease({ sid });
```

Note: In the current codebase, these endpoints are scaffolds for future logic. They return mock responses but show the intended flow.

## Listen for realtime events (SSE)

Endpoint: GET /v1/realtime/stream emits events like:
- heartbeat (today)
- future: incoming_call, call_updated, call_ended

Note: The current SSE endpoint is unauthenticated in code; scope and filtering will be added. You may front this with your own authenticated proxy if needed.

In the browser:

```
const es = new EventSource(`${BASE}/v1/realtime/stream`, { withCredentials: false });
es.addEventListener('heartbeat', (ev) => console.log('hb', ev.data));
es.addEventListener('incoming_call', (ev) => {
  const payload = JSON.parse(ev.data);
  // Update UI to show incoming call card
});

// Remember to close on unmount
// es.close();
```

If auth scoping is needed, you can proxy the SSE behind your own endpoint that validates auth and forwards events, or embed org scoping in the stream and filter on the backend (see RealtimeController and docs/telephony-and-realtime.md).

## Display call history and artifacts

The Calls browse endpoints provide list/detail and URLs for recordings/voicemails:
- GET /v1/calls?limit=&cursor=
- GET /v1/calls/:id
- GET /v1/calls/:id/recording-url
- GET /v1/calls/:id/voicemail-url

SDK usage:

```
const page = await api.calls.callsBrowseControllerList({ limit: 50 });
const call = await api.calls.callsBrowseControllerGetById({ id });
const { url: recordingUrl } = await api.calls.callsBrowseControllerGetRecordingUrl({ id });
const { url: vmUrl } = await api.calls.callsBrowseControllerGetVoicemailUrl({ id });
```

Note: In the current implementation, list/detail are placeholders; recording/voicemail URLs are mocked until the data model lands.

## Putting it together in React

Example React hook to manage device and outbound calls:

```
import { useEffect, useRef, useState } from 'react';
import { ConvofiApiClient } from '@convofi/api-sdk';

export function useConvofiVoice(apiBase, getAccessToken) {
  const apiRef = useRef(null);
  const [device, setDevice] = useState(null);
  const [status, setStatus] = useState('idle');

  useEffect(() => {
    apiRef.current = new ConvofiApiClient({
      BASE: apiBase,
      TOKEN: async () => `Bearer ${await getAccessToken()}`,
    });
  }, [apiBase, getAccessToken]);

  const init = async () => {
    setStatus('initializing');
    const { token } = await apiRef.current.voice.voiceControllerGetToken();
    const dev = await window.Twilio.Device.create(token, { logLevel: 1 });
    dev.on('ready', () => setStatus('ready'));
    dev.on('error', () => setStatus('error'));
    dev.on('incoming', (conn) => {
      // surface incoming UI; optionally claim via apiRef.current.calls.callsControllerClaim({ sid: conn.parameters.CallSid })
    });
    try { await dev.audio.requestPermission(); } catch {}
    setDevice(dev);
  };

  const call = async (toE164) => {
    if (!device) throw new Error('Device not ready');
    return await device.connect({ To: toE164 });
  };

  return { api: apiRef.current, device, init, call, status };
}
```

## Security and environment notes
- Do not expose long-lived credentials in the browser. The backend mints short-lived Twilio tokens.
- Ensure CORS and CSP allow loading the Twilio SDK script and media access.
- Use HTTPS; browsers require it for mic access.

## Troubleshooting
- If the device never gets ready: verify /v1/voice/token succeeds and the Twilio SDK script is loaded (see test-voice.html for a resilient loader).
- One-way audio: check microphone permissions and enterprise firewalls; Twilio typically uses WebRTC ICE/STUN/TURN.
- Outbound fails: make sure your TwiML app is configured to point to /v1/voice/outbound-twiml and that callerId is valid.
- Inbound not appearing: verify Twilio webhook config points to /v1/webhooks/twilio/voice and number is assigned.

## Next steps
- Replace placeholder Calls endpoints with real DB-backed implementations (claims, answering, state).
- Emit structured realtime events when calls are created/updated/ended and scope them per org.
- Add UI components for inbound call toast, claim/answer, active call controls, and history.

