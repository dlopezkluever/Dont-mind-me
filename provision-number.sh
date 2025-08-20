#!/bin/bash

# Script to provision the phone number in the database
# This needs to be run with proper auth token

PHONE_NUMBER="+16146658669"
ORG_ID="YOUR_ORG_ID_HERE"  # Replace with actual org ID
AUTH_TOKEN="YOUR_AUTH_TOKEN_HERE"  # Replace with actual JWT token

echo "Provisioning phone number: $PHONE_NUMBER"

# First, we need to get the organization ID and auth token
echo "Steps to provision the number:"
echo "1. Get a valid JWT token from Cognito"
echo "2. Get or create an organization"
echo "3. Provision the phone number"
echo ""
echo "Example API calls:"
echo ""
echo "# 1. Create an organization (if needed):"
echo "curl -X POST https://api.convofi.com/v1/orgs \\"
echo "  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"name\": \"Test Organization\"}'"
echo ""
echo "# 2. Provision the phone number:"
echo "curl -X POST https://api.convofi.com/v1/orgs/YOUR_ORG_ID/channels/phone/provision \\"
echo "  -H 'Authorization: Bearer YOUR_JWT_TOKEN' \\"
echo "  -H 'Content-Type: application/json' \\"
echo "  -d '{\"phoneNumber\": \"+16146658669\", \"friendlyName\": \"Main Line\"}'"