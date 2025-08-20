# Security Fix: Organization Data Isolation

## Critical Security Issue Found
Users could access data from organizations they didn't belong to, specifically:
- When no `X-Organization-Id` header was provided, the API returned data from `org-demo` 
- Users could explicitly request any orgId and get data without membership validation

## Root Cause
The API was using organization IDs from request headers without validating user membership. The `@OrgId()` decorator simply extracted the header value without any security checks.

## The Fix
Created a comprehensive organization access control system:

### 1. New OrgAccessGuard (`apps/api/src/common/guards/org-access.guard.ts`)
- Validates user identity from JWT token
- Verifies user's organization memberships
- Auto-selects org for single-org users
- Requires explicit selection for multi-org users
- Blocks access to organizations user doesn't belong to
- Attaches validated orgId to request context

### 2. Updated OrgId Decorator
- Now uses validated orgId from guard
- Falls back to header only for backwards compatibility

### 3. Applied Guard to All Protected Controllers
Updated the following controllers with `@UseGuards(BearerAuthGuard, OrgAccessGuard)`:
- MessagesController
- CallsController (CallsBrowseController)
- ReviewsController
- ContactsController
- TemplatesController
- AnalyticsController
- SocialController
- WidgetController
- AiController
- VoicemailsController
- MediaController
- BillingController

## Security Improvements
1. **Membership Validation**: Every request now validates the user has access to the requested organization
2. **No Data Leakage**: Users cannot access data from organizations they don't belong to
3. **Smart Defaults**: Single-org users get automatic org selection for better UX
4. **Multi-org Support**: Users with multiple orgs must explicitly specify which one

## Testing the Fix
Use the provided test script:
```bash
./test-org-security.sh YOUR_JWT_TOKEN
```

This will verify:
- Users can only access their own organizations
- org-demo is blocked for non-members
- Auto-selection works for single-org users
- Multi-org users get appropriate errors

## Deployment Steps
1. Review all changes
2. Run tests locally: `npm test`
3. Build the API: `npm run build`
4. Update OpenAPI spec: `npm run sdk`
5. Deploy to staging first
6. Run security tests on staging
7. Deploy to production
8. Monitor for any access errors

## Impact on Frontend
The frontend may need updates to:
- Always send `X-Organization-Id` header for multi-org users
- Handle 403 Forbidden errors when org access is denied
- Handle 400 Bad Request when org selection is required

## Phone Number Provisioning
Separately, the phone number `+16146658669` needs to be provisioned to receive calls:
```bash
curl -X POST https://api.convofi.com/v1/orgs/YOUR_ORG_ID/channels/phone/provision \
  -H 'Authorization: Bearer YOUR_TOKEN' \
  -H 'Content-Type: application/json' \
  -d '{"phoneNumber": "+16146658669", "friendlyName": "Main Line"}'
```