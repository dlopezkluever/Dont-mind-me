#!/bin/bash

# Test script to verify org security fix
# This will test that users can only access their own org's data

echo "=== Organization Security Test ==="
echo ""
echo "This script tests the org isolation security fix"
echo ""

# You'll need to replace this with your actual JWT token
TOKEN=${1:-"YOUR_JWT_TOKEN"}

if [ "$TOKEN" == "YOUR_JWT_TOKEN" ]; then
  echo "Usage: ./test-org-security.sh YOUR_JWT_TOKEN"
  echo ""
  echo "Get your JWT token from the browser dev tools after logging in"
  exit 1
fi

BASE_URL="https://api.convofi.com/v1"

echo "1. Testing: Get user's organizations"
echo "------------------------------------"
curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/me/orgs" | jq '.items[] | {id, name}'

echo ""
echo "2. Testing: Messages WITHOUT org header (should now fail or auto-select)"
echo "------------------------------------------------------------------------"
response=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -H "Authorization: Bearer $TOKEN" "$BASE_URL/messages")
http_status=$(echo "$response" | grep "HTTP_STATUS" | cut -d: -f2)
body=$(echo "$response" | grep -v "HTTP_STATUS")

if [ "$http_status" == "200" ]; then
  echo "✅ Status 200 - Auto-selected an org"
  echo "$body" | jq '{message_count: .items | length}'
elif [ "$http_status" == "400" ]; then
  echo "✅ Status 400 - Correctly requires org selection for multi-org user"
  echo "$body" | jq '.error'
elif [ "$http_status" == "403" ]; then
  echo "✅ Status 403 - User has no orgs"
  echo "$body" | jq '.error'
else
  echo "❌ Unexpected status: $http_status"
  echo "$body" | jq '.'
fi

echo ""
echo "3. Testing: Access to org-demo (should fail if not a member)"
echo "------------------------------------------------------------"
response=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -H "Authorization: Bearer $TOKEN" -H "X-Organization-Id: org-demo" "$BASE_URL/messages")
http_status=$(echo "$response" | grep "HTTP_STATUS" | cut -d: -f2)
body=$(echo "$response" | grep -v "HTTP_STATUS")

if [ "$http_status" == "403" ]; then
  echo "✅ Status 403 - Correctly blocked access to org-demo"
  echo "$body" | jq '.error'
elif [ "$http_status" == "200" ]; then
  echo "❌ SECURITY BUG: Still allowing access to org-demo!"
  echo "$body" | jq '{message_count: .items | length, first_message: .items[0]}'
else
  echo "Status: $http_status"
  echo "$body" | jq '.'
fi

echo ""
echo "4. Testing: Access to your actual org (should work)"
echo "---------------------------------------------------"
# Get first org ID
ORG_ID=$(curl -s -H "Authorization: Bearer $TOKEN" "$BASE_URL/me/orgs" | jq -r '.items[0].id')

if [ "$ORG_ID" != "null" ] && [ -n "$ORG_ID" ]; then
  echo "Using your org: $ORG_ID"
  response=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -H "Authorization: Bearer $TOKEN" -H "X-Organization-Id: $ORG_ID" "$BASE_URL/messages")
  http_status=$(echo "$response" | grep "HTTP_STATUS" | cut -d: -f2)
  body=$(echo "$response" | grep -v "HTTP_STATUS")
  
  if [ "$http_status" == "200" ]; then
    echo "✅ Status 200 - Successfully accessed your org's messages"
    echo "$body" | jq '{message_count: .items | length}'
  else
    echo "❌ Unexpected status: $http_status"
    echo "$body" | jq '.'
  fi
else
  echo "Could not determine your org ID"
fi

echo ""
echo "=== Summary ==="
echo "The security fix should:"
echo "1. ✅ Block access to orgs you don't belong to"
echo "2. ✅ Auto-select org for single-org users"
echo "3. ✅ Require explicit org selection for multi-org users"
echo "4. ✅ Allow access to your own org's data"