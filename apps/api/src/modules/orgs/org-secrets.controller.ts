import { Body, Controller, Param, Post, UseGuards, ForbiddenException, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { PrismaService } from '../../common/providers/prisma.service';
import { SecretsService } from '../../common/providers/secrets.service';
import { IsOptional, IsString, Matches } from 'class-validator';

class SetTwilioSecretsDto {
  @IsOptional()
  @IsString()
  accountSid?: string;

  @IsOptional()
  @IsString()
  apiKeySid?: string;

  @IsOptional()
  @IsString()
  apiKeySecret?: string;

  @IsOptional()
  @IsString()
  authToken?: string;

  @IsOptional()
  @IsString()
  appSid?: string;

  @IsOptional()
  @IsString()
  @Matches(/^\+[1-9]\d{7,19}$/, { message: 'callerId must be E.164' })
  callerId?: string; // +E.164
}

@ApiTags('Org Secrets')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('orgs/:orgId/secrets/twilio')
export class OrgSecretsController {
  constructor(private readonly prisma: PrismaService, private readonly secrets: SecretsService) {}

  private async assertOwnerOrAdmin(user: any, orgId: string) {
    const sub = (user?.sub as string | undefined) || (user?.username as string | undefined);
    const email = (user?.email as string | undefined)?.toLowerCase();
    const u = await this.prisma.user.findFirst({
      where: { OR: [sub ? { cognitoSub: sub } : undefined, email ? { email } : undefined].filter(Boolean) as any },
      select: { id: true },
    });
    if (!u) throw new ForbiddenException('User not found');
    const m = await this.prisma.organizationUser.findUnique({ where: { organizationId_userId: { organizationId: orgId, userId: u.id } } });
    if (!m || (m.role !== 'owner' && m.role !== 'admin')) throw new ForbiddenException('Requires owner or admin');
  }

  @Post()
  @ApiParam({ name: 'orgId' })
  @ApiOkResponse({ description: 'Stores or updates Twilio secrets for the organization' })
  async setTwilioSecrets(@Param('orgId') orgId: string, @Body() body: SetTwilioSecretsDto, @Req() req: any) {
    await this.assertOwnerOrAdmin(req.user, orgId);
    // Basic normalization: trim values
    const trimmed: any = {};
    for (const [k, v] of Object.entries(body || {})) {
      if (typeof v === 'string') trimmed[k] = v.trim();
    }
    await this.secrets.setTwilioSecretsForOrg(orgId, trimmed);
    return { ok: true };
  }
}

