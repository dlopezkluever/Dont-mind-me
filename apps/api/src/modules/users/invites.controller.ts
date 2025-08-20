import { Body, Controller, Post, BadRequestException, NotFoundException, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../../common/providers/prisma.service';
import { BearerAuthGuard } from '../../common/guards/auth.guard';

class AcceptInviteDto {
  token!: string;
}

@ApiTags('Invites')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('invites')
export class InvitesPublicController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('accept')
  async accept(@Body() body: AcceptInviteDto, @Req() req: any) {
    const token = body.token?.trim();
    if (!token) throw new BadRequestException('token required');

    const inv = await this.prisma.invite.findFirst({ where: { token } });
    if (!inv) throw new NotFoundException('invalid token');
    if (inv.status !== 'pending') throw new BadRequestException('invite not pending');
    if (inv.expiresAt.getTime() < Date.now()) throw new BadRequestException('invite expired');

    const emailClaim = (req?.user?.email as string | undefined)?.toLowerCase();
    if (!emailClaim || emailClaim !== inv.email.toLowerCase()) {
      throw new BadRequestException('email mismatch');
    }

    // Upsert user by email. If cognitoSub present, set/refresh on first acceptance.
    const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
    const user = await this.prisma.user.upsert({
      where: { email: inv.email.toLowerCase() },
      update: sub ? { cognitoSub: sub } : {},
      create: { email: inv.email.toLowerCase(), cognitoSub: sub || `pending-${Date.now()}` },
      select: { id: true },
    });

    // Add membership (idempotent via composite key)
    await this.prisma.organizationUser.upsert({
      where: { organizationId_userId: { organizationId: inv.organizationId, userId: user.id } },
      update: { role: inv.role },
      create: { organizationId: inv.organizationId, userId: user.id, role: inv.role },
    });

    await this.prisma.invite.update({
      where: { id: inv.id },
      data: { status: 'accepted', acceptedAt: new Date() },
    });

    return { status: 'accepted', organizationId: inv.organizationId };
  }
}
