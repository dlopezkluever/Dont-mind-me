# Organization Secrets Auto-Creation Test Plan

## Changes Made

Modified `OrganizationsController` to automatically create placeholder Twilio secrets in AWS Secrets Manager when a new organization is created.

### Key Changes:
1. Imported `SecretsService` into `OrganizationsController`
2. Injected `SecretsService` as a dependency in the constructor
3. Added logic after organization creation to create placeholder secrets
4. Used try-catch to ensure org creation succeeds even if secret creation fails

### Placeholder Secrets Created:
- `accountSid`: 'placeholder_account_sid'
- `apiKeySid`: 'placeholder_api_key_sid'  
- `apiKeySecret`: 'placeholder_api_key_secret'
- `authToken`: 'placeholder_auth_token'

## Testing Steps

1. **Start the API server**:
   ```bash
   npm run dev:api
   ```

2. **Create a new organization** via API:
   ```bash
   curl -X POST http://localhost:3000/orgs \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Test Organization",
       "phoneNumber": "+1234567890"
     }'
   ```

3. **Check AWS Secrets Manager** for the newly created secrets:
   - Secret path format: `{prefix}/{orgId}/accountSid`
   - Where prefix is: `convofi-dev/twilio` (or as configured in environment)
   - The org ID from the response should have corresponding secrets

4. **Update the secrets** with real Twilio credentials:
   ```bash
   curl -X POST http://localhost:3000/orgs/{orgId}/secrets/twilio \
     -H "Authorization: Bearer YOUR_JWT_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "accountSid": "AC...",
       "apiKeySid": "SK...",
       "apiKeySecret": "...",
       "authToken": "..."
     }'
   ```

## Expected Behavior

1. When creating an org, the API logs should show:
   - "Creating placeholder Twilio secrets for org {id} in AWS Secrets Manager..."
   - "Successfully created placeholder secrets for org {id}"

2. In AWS Secrets Manager, you should see new secrets created at:
   - `convofi-dev/twilio/{orgId}/accountSid`
   - `convofi-dev/twilio/{orgId}/apiKeySid`
   - `convofi-dev/twilio/{orgId}/apiKeySecret`
   - `convofi-dev/twilio/{orgId}/authToken`

3. These placeholder values can be updated later with real Twilio subaccount credentials via the `/orgs/{orgId}/secrets/twilio` endpoint.

## Error Handling

If secret creation fails (e.g., due to AWS permissions), the organization will still be created successfully, and an error will be logged. The secrets can be created/updated later using the dedicated endpoint.