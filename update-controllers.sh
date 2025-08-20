#!/bin/bash

# Script to update all controllers that need OrgAccessGuard

echo "Updating controllers with OrgAccessGuard..."

# List of controllers that need org validation (excluding health, webhooks, etc.)
CONTROLLERS=(
  "apps/api/src/modules/contacts/contacts.controller.ts"
  "apps/api/src/modules/templates/templates.controller.ts"
  "apps/api/src/modules/analytics/analytics.controller.ts"
  "apps/api/src/modules/social/social.controller.ts"
  "apps/api/src/modules/widget/widget.controller.ts"
  "apps/api/src/modules/ai/ai.controller.ts"
  "apps/api/src/modules/voicemails/voicemails.controller.ts"
  "apps/api/src/modules/media/media.controller.ts"
  "apps/api/src/modules/billing/billing.controller.ts"
)

for file in "${CONTROLLERS[@]}"; do
  echo "Processing: $file"
  
  # Check if file exists
  if [ ! -f "$file" ]; then
    echo "  File not found, skipping..."
    continue
  fi
  
  # Check if already has OrgAccessGuard
  if grep -q "OrgAccessGuard" "$file"; then
    echo "  Already has OrgAccessGuard, skipping..."
    continue
  fi
  
  # Add import for OrgAccessGuard after BearerAuthGuard import
  sed -i.bak "/import.*BearerAuthGuard.*from/a\\
import { OrgAccessGuard } from '../../common/guards/org-access.guard';" "$file"
  
  # Update @UseGuards decorator to include OrgAccessGuard
  sed -i.bak "s/@UseGuards(BearerAuthGuard)/@UseGuards(BearerAuthGuard, OrgAccessGuard)/g" "$file"
  
  echo "  Updated!"
done

echo "Done! Remember to:"
echo "1. Review the changes"
echo "2. Test the API endpoints"
echo "3. Update the OpenAPI spec (npm run sdk)"
echo "4. Deploy the changes"