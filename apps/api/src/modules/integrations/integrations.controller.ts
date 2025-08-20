import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { BearerAuthGuard } from '../../common/guards/auth.guard';

@ApiTags('Integrations')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('orgs/:orgId/integrations')
export class IntegrationsController {
  @Get()
  @ApiParam({ name: 'orgId' })
  @ApiOkResponse({ description: 'List integration statuses' })
  list() {
    // Placeholder: real implementation should query Integration table
    return { items: [] };
  }

  @Post(':provider/connect')
  @ApiParam({ name: 'orgId' })
  @ApiParam({ name: 'provider', schema: { type: 'string', enum: ['meta', 'google_business'] } })
  @ApiOkResponse({ description: 'Start OAuth flow and return authorization URL' })
  connect(@Query('redirectUri') redirectUri?: string) {
    // Placeholder: return mock URL with state token; frontend should navigate the user
    return { authUrl: 'https://example.com/oauth/authorize?state=STATE', redirectUri };
  }
}

