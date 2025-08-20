# How to Publish SDK v1.3.0

The GitHub Actions workflow failed because `openapi-typescript-codegen` wasn't installed. I've fixed this, but we need to re-trigger the workflow.

## Option 1: Re-trigger GitHub Actions (Recommended)

1. Go to: https://github.com/Convofi/convofi-backend/actions
2. Find the "Publish SDK" workflow
3. Click "Run workflow" 
4. Select the `v1.3.0` tag
5. Click "Run workflow"

Or use GitHub CLI:
```bash
gh workflow run publish-sdk.yml --ref v1.3.0
```

## Option 2: Delete and Re-create Tag

This will automatically trigger the workflow:
```bash
# Delete the tag locally and remotely
git tag -d v1.3.0
git push origin :refs/tags/v1.3.0

# Wait a moment, then recreate it
git tag -a v1.3.0 -m "Release v1.3.0 - Organization Access Security Fix" 57cacb8
git push origin v1.3.0
```

## Option 3: Manual Publishing

If GitHub Actions continues to fail, use the manual script:

```bash
# Set your GitHub token (create at https://github.com/settings/tokens)
export GITHUB_TOKEN=your_personal_access_token

# Run the manual publish script
./publish-sdk-manual.sh 1.3.0
```

## Verify Publication

After publishing, verify the package:
```bash
# Check available versions
npm view @convofi/api-sdk versions --registry=https://npm.pkg.github.com

# Or visit
https://github.com/Convofi/convofi-backend/packages
```

## Create GitHub Release

Once the SDK is published, create a GitHub Release to mark v1.3.0 as "latest":

1. Go to: https://github.com/Convofi/convofi-backend/releases/new
2. Choose tag: `v1.3.0`
3. Set as latest release: ✅
4. Title: `v1.3.0 - Organization Access Security Fix`
5. Description:
```markdown
## 🔒 Security Release

This release fixes a critical security vulnerability where users could access data from organizations they don't belong to.

### Security Improvements
- Added `OrgAccessGuard` to validate organization membership on all endpoints
- Users can only access data from organizations they belong to
- Automatic org selection for single-org users
- Required explicit org selection for multi-org users

### Breaking Changes
- API now validates organization membership for all requests
- Returns 403 Forbidden for unauthorized organization access
- Multi-org users must provide `X-Organization-Id` header

### SDK Updates
- Version 1.3.0 with all security updates
- Fixed duplicate parameter issue in WidgetService
- Regenerated with latest OpenAPI specification

### Installation
```bash
npm install @convofi/api-sdk@1.3.0
```

### Migration Guide
Frontend applications should:
1. Update to SDK v1.3.0
2. Handle 403 errors for unauthorized org access
3. Provide `X-Organization-Id` header for multi-org users
```
6. Click "Publish release"