#!/bin/bash

# Manual SDK publishing script
# This can be used to manually publish the SDK if GitHub Actions fails

echo "=== Manual SDK Publishing Script ==="
echo ""

# Check if we're in the right directory
if [ ! -f "package.json" ] || [ ! -d "packages/api-sdk" ]; then
  echo "Error: Must run from the convofi-backend root directory"
  exit 1
fi

# Check for GitHub token
if [ -z "$GITHUB_TOKEN" ] && [ -z "$NPM_TOKEN" ]; then
  echo "Error: GITHUB_TOKEN or NPM_TOKEN environment variable must be set"
  echo ""
  echo "To set it:"
  echo "  export GITHUB_TOKEN=your_github_personal_access_token"
  echo ""
  echo "Create a token at: https://github.com/settings/tokens"
  echo "With permissions: write:packages, read:packages"
  exit 1
fi

VERSION=${1:-"1.3.0"}
echo "Publishing SDK version: $VERSION"
echo ""

# Navigate to SDK directory
cd packages/api-sdk

# Ensure we have the latest code
echo "1. Building SDK..."
npm run build

if [ $? -ne 0 ]; then
  echo "Error: SDK build failed"
  exit 1
fi

# Set npm registry
echo "2. Configuring npm registry..."
npm config set @convofi:registry https://npm.pkg.github.com

# Authenticate
if [ -n "$GITHUB_TOKEN" ]; then
  echo "//npm.pkg.github.com/:_authToken=$GITHUB_TOKEN" > ~/.npmrc
elif [ -n "$NPM_TOKEN" ]; then
  echo "//npm.pkg.github.com/:_authToken=$NPM_TOKEN" > ~/.npmrc
fi

# Publish
echo "3. Publishing to GitHub Packages..."
npm publish

if [ $? -eq 0 ]; then
  echo ""
  echo "✅ Successfully published @convofi/api-sdk@$VERSION"
  echo ""
  echo "To install in your project:"
  echo "  npm install @convofi/api-sdk@$VERSION"
  echo ""
  echo "Make sure your project's .npmrc includes:"
  echo "  @convofi:registry=https://npm.pkg.github.com"
else
  echo ""
  echo "❌ Publishing failed"
  echo ""
  echo "Common issues:"
  echo "1. Token doesn't have write:packages permission"
  echo "2. Version already exists"
  echo "3. Not authenticated properly"
fi