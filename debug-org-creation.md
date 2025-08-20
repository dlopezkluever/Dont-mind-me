# Debugging Organization Creation 500 Error

## The Issue
Frontend gets 500 Internal Server Error when trying to create an organization.

## Potential Causes

### 1. Database Connection Issue
The API might not be able to connect to the database.

### 2. Missing Required Fields
Check if the frontend is sending all required fields:
- `name` (optional, but check if empty string causes issues)
- Any other fields that might have database constraints

### 3. User Creation/Upsert Issue
The org creation first tries to upsert the user, which might fail if:
- Email is invalid or missing
- Cognito sub is missing
- Database constraints are violated

### 4. Check Frontend Request

Open browser DevTools and check:

1. **Request Headers:**
```
Authorization: Bearer [token]
Content-Type: application/json
X-Organization-Id: [should NOT be present]
```

2. **Request Body:**
```json
{
  "name": "Organization Name",
  "phoneNumber": "+1234567890" // optional, must be E.164 if provided
}
```

3. **Response:**
Look for the actual error message in the response body.

## Testing with cURL

Get a fresh JWT token and test:

```bash
# Get token from browser, then:
TOKEN="your-jwt-token-here"

# Test org creation
curl -X POST https://api.convofi.com/v1/orgs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Organization"}' \
  -v
```

## Local Testing

To test locally and see the actual error:

1. Start the API locally:
```bash
npm run dev:api
```

2. Test with the same request
3. Check the console for the actual error

## Code Review

The org creation code (`OrganizationsController.create`) does:

1. Extracts user identity from JWT (sub or email)
2. Upserts the user in database
3. Creates the organization
4. Adds user as owner
5. Optionally creates phone channels

The error could be at any of these steps.

## Most Likely Issues

Based on the code, the most likely issues are:

1. **Frontend sending X-Organization-Id header** - This would trigger OrgAccessGuard on other endpoints
2. **Database not accessible** - The deployed API can't reach the database
3. **User upsert failing** - Unique constraint or missing required fields
4. **Phone number validation** - If provided, must be valid E.164 format

## Quick Fixes to Try

1. **Remove any X-Organization-Id header from the request**
2. **Try without phoneNumber field**
3. **Ensure name is not empty string**
4. **Check JWT token is valid and contains user email or sub**