# New Organization Management Endpoints Test Guide

## Summary of Implemented Features

### 1. Subscription Management (✅ IMPLEMENTED)

#### Cancel Subscription
```bash
DELETE /v1/billing/subscription
Authorization: Bearer <jwt_token>
```

#### Downgrade/Upgrade Subscription
```bash
PATCH /v1/billing/subscription
Content-Type: application/json
Authorization: Bearer <jwt_token>

{
  "planId": "new_plan_id"
}
```

### 2. Ownership Transfer (✅ IMPLEMENTED)

#### Update Member Role
```bash
PATCH /v1/orgs/{orgId}/members/{userId}
Content-Type: application/json
Authorization: Bearer <jwt_token>

{
  "role": "admin" | "member" | "owner"
}
```

#### Transfer Ownership
```bash
POST /v1/orgs/{orgId}/transfer-ownership
Content-Type: application/json
Authorization: Bearer <jwt_token>

{
  "newOwnerId": "user_id_of_new_owner"
}
```

### 3. Organization Status Management (✅ IMPLEMENTED)

#### Update Organization (including status)
```bash
PATCH /v1/orgs/{orgId}
Content-Type: application/json
Authorization: Bearer <jwt_token>

{
  "status": "inactive" | "active",
  "name": "Optional new name",
  "industry": "Optional industry",
  "businessType": "Optional business type",
  "description": "Optional description",
  "website": "Optional website"
}
```

## Permission Requirements

- **Subscription Management**: Requires valid organization context
- **Member Role Updates**: Only organization owners can change member roles
- **Ownership Transfer**: Only current owner can transfer ownership
- **Organization Updates**: Owners and admins can update organization details

## Implementation Notes

1. All endpoints include proper validation and error handling
2. Ownership transfer uses database transactions for consistency
3. Status updates support both 'active' and 'inactive' states
4. Subscription endpoints are prepared for Stripe integration (TODOs in place)
5. All endpoints return structured responses with success messages

## Testing Checklist

- [ ] Test subscription cancellation with valid organization
- [ ] Test subscription upgrade/downgrade with valid plan ID
- [ ] Test member role updates by organization owner
- [ ] Test ownership transfer between existing members
- [ ] Test organization status update (active to inactive)
- [ ] Test permission validation (non-owners trying to change roles)
- [ ] Test error handling for invalid inputs