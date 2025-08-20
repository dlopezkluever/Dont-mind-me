# How to Test User Organization Membership

## The Issue
You're logged in as `ali568osu@gmail.com` but seeing messages from `org-demo`. This could be because:

1. **Your user IS a member of org-demo** (needs verification)
2. **The API has a bug** where missing org headers returns all messages
3. **The frontend isn't sending the X-Organization-Id header**

## Getting Your JWT Token

1. Open your browser and log into the Convofi app
2. Open Developer Tools (F12 or right-click → Inspect)
3. Go to the Network tab
4. Make any action that calls the API (like refreshing messages)
5. Find a request to `api.convofi.com`
6. Look at the Request Headers
7. Copy the value of `Authorization: Bearer eyJ...` (the long token)

## Testing Once You Have the Token

Replace `YOUR_JWT_TOKEN` with your actual token in these commands:

### 1. Check which organizations you belong to:
```bash
curl -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  https://api.convofi.com/v1/me/orgs | jq
```

Expected response will show your organizations:
```json
{
  "items": [
    {
      "id": "org-xxx",
      "name": "Your Organization",
      "role": "admin"
    }
  ]
}
```

### 2. Test messages WITHOUT org header (this shows the bug):
```bash
curl -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  https://api.convofi.com/v1/messages | jq '.items[0]'
```

If this returns messages and you're NOT in any org, that's a bug!

### 3. Test with explicit org-demo header:
```bash
curl -H 'Authorization: Bearer YOUR_JWT_TOKEN' \
  -H 'X-Organization-Id: org-demo' \
  https://api.convofi.com/v1/messages | jq '.items[0]'
```

This should only work if you're actually a member of org-demo.

## The Phone Number Issue

The phone number `+16146658669` is NOT provisioned in any organization, which is why incoming calls fail. To fix this:

1. First, create or join an organization (using the API)
2. Then provision the phone number to that org

## What We Found

Based on the code review:

1. **The OrgId decorator** only reads from headers, not from user's actual memberships
2. **Messages controller** uses `organizationId: orgId` in the query, but if `orgId` is undefined, this could cause issues
3. **The phone number** needs to be in the `channels` table to receive calls

## Next Steps

1. Run the curl commands above with your JWT token
2. Share the results so we can see:
   - Which orgs you belong to
   - Whether you're getting org-demo messages incorrectly
   - Whether the frontend is sending the right headers