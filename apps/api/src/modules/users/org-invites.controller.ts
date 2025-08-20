import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../common/providers/prisma.service';
import { MailService } from '../../common/providers/mail.service';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import crypto from 'node:crypto';

class CreateInviteDto {
  email!: string;
  role?: string;
  fullName?: string;
  locationId?: string;
}

@ApiTags('Org Invites')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('orgs/:orgId/invites')
export class OrgInvitesController {
  constructor(private readonly prisma: PrismaService, private readonly mail: MailService) {}

  private async assertAdmin(req: any, orgId: string) {
    const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
    const email = (req?.user?.email as string | undefined)?.toLowerCase();
    const user = await this.prisma.user.findFirst({
      where: { OR: [sub ? { cognitoSub: sub } : undefined, email ? { email } : undefined].filter(Boolean) as any },
      select: { id: true },
    });
    if (!user) throw new ForbiddenException('User not found');
    const membership = await this.prisma.organizationUser.findUnique({
      where: { organizationId_userId: { organizationId: orgId, userId: user.id } },
    });
    if (!membership || (membership.role !== 'owner' && membership.role !== 'admin')) {
      throw new ForbiddenException('Requires owner or admin');
    }
  }

  @Get()
  async list(@Param('orgId') orgId: string, @Req() req: any) {
    await this.assertAdmin(req, orgId);
    const invites = await this.prisma.invite.findMany({
      where: { organizationId: orgId, status: 'pending' },
      orderBy: { createdAt: 'desc' },
      select: { id: true, email: true, role: true, status: true, createdAt: true, expiresAt: true },
    });
    return { items: invites };
  }

  @Post()
  async create(@Param('orgId') orgId: string, @Req() req: any, @Body() body: CreateInviteDto) {
    await this.assertAdmin(req, orgId);
    const email = body.email?.toLowerCase().trim();
    if (!email) throw new BadRequestException('email required');
    const role = (body.role || 'member').trim();
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days

    const inv = await this.prisma.invite.create({
      data: { organizationId: orgId, email, role, token, expiresAt, fullName: body.fullName || undefined, locationId: body.locationId || undefined },
      select: { id: true, email: true, role: true, status: true, createdAt: true, expiresAt: true, token: true, fullName: true, locationId: true },
    });

    const acceptUrl = `https://app.convofi.com/invite/accept?token=${inv.token}`;

    // Attempt to send via SES; do not fail the API if email sending fails.
    try {
      // Optionally fetch org name for nicer subject
      const org = await this.prisma.organization.findUnique({ where: { id: orgId }, select: { name: true } });
      await this.mail.sendInviteEmail({ to: inv.email, acceptUrl, expiresAt: inv.expiresAt, orgName: org?.name, role: inv.role });
    } catch (err) {
      // Swallow to keep creation successful; clients can re-trigger email if needed
    }

    return { ...inv, acceptUrl };
  }

  @Delete(':id')
  async cancel(@Param('orgId') orgId: string, @Param('id') id: string, @Req() req: any) {
    await this.assertAdmin(req, orgId);
    const inv = await this.prisma.invite.findUnique({ where: { id } });
    if (!inv || inv.organizationId !== orgId) throw new NotFoundException();
    if (inv.status !== 'pending') return { status: 'noop' };
    const canceled = await this.prisma.invite.update({
      where: { id },
      data: { status: 'canceled', canceledAt: new Date() },
      select: { id: true, status: true, canceledAt: true },
    });
    return canceled;
  }
}
