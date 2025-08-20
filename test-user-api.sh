#!/bin/bash

# This script tests the API endpoints for user ali568osu@gmail.com
# We need to get a JWT token first

echo "Testing API for user: ali568osu@gmail.com"
echo "Cognito Sub: c4b85478-60c1-70cf-be0e-8b0583705c02"
echo ""

# Note: We need a valid JWT token. You can get one by:
# 1. Logging into the frontend app
# 2. Opening browser dev tools
# 3. Looking at Network tab for API calls
# 4. Copying the Authorization header

# For now, let's test what we can without auth
echo "=== Testing public endpoints ==="

# Test if the user's phone number is provisioned
echo "Testing if +16146658669 is provisioned:"
curl -s "https://api.convofi.com/v1/voice/inbound-twiml?To=%2B16146658669&From=%2B1234567890&CallSid=TestCall" | head -1

echo ""
echo "=== To test authenticated endpoints, we need a JWT token ==="
echo ""
echo "Once you have a JWT token, you can test:"
echo ""
echo "1. Check user's organizations:"
echo "curl -H 'Authorization: Bearer YOUR_JWT_TOKEN' \\"
echo "  https://api.convofi.com/v1/me/orgs"
echo ""
echo "2. Get messages (without org header - will show what org is used):"
echo "curl -H 'Authorization: Bearer YOUR_JWT_TOKEN' \\"
echo "  https://api.convofi.com/v1/messages"
echo ""
echo "3. Get messages with specific org:"
echo "curl -H 'Authorization: Bearer YOUR_JWT_TOKEN' \\"
echo "  -H 'X-Organization-Id: org-demo' \\"
echo "  https://api.convofi.com/v1/messages"
echo ""

# Let's also check RDS directly via AWS CLI
echo "=== Checking RDS Database ==="
echo "To query the database directly, we'd need to:"
echo "1. Set up an EC2 bastion host or use RDS Proxy"
echo "2. Or temporarily allow your IP in the RDS security group"
echo ""

# Check if we can get RDS instance details
echo "Checking RDS instance status:"
aws rds describe-db-instances --db-instance-identifier convofi-dev-postgres --query "DBInstances[0].{Status:DBInstanceStatus,Endpoint:Endpoint.Address}" --output json 2>/dev/null || echo "RDS instance not found or no access"