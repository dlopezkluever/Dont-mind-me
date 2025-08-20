import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { PrismaService } from '../../common/providers/prisma.service';

@ApiTags('Me')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('me')
export class MeController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('orgs')
  @ApiOkResponse({ description: 'Organizations current user belongs to' })
  async listOrgs(@Req() req: any) {
    // Identify user by Cognito sub (preferred) or email claim
    const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
    const email = (req?.user?.email as string | undefined)?.toLowerCase();

    console.log('listOrgs - JWT claims:', { sub, email, username: req?.user?.username });

    // Build where clause based on available identifiers
    let whereClause: any;
    if (sub && email) {
      whereClause = {
        OR: [
          { cognitoSub: sub },
          { email }
        ]
      };
    } else if (sub) {
      whereClause = { cognitoSub: sub };
    } else if (email) {
      whereClause = { email };
    } else {
      // No valid identifier
      console.log('listOrgs - No valid identifier found');
      return { items: [] };
    }

    console.log('listOrgs - Prisma where clause:', JSON.stringify(whereClause));

    let user;
    try {
      user = await this.prisma.user.findFirst({
        where: whereClause,
        select: { id: true },
      });
      console.log('listOrgs - User found:', user);
    } catch (error) {
      console.error('listOrgs - Prisma error:', error);
      throw error;
    }

    if (!user) {
      console.log('listOrgs - No user found, returning empty');
      return { items: [] as Array<{ id: string; name: string; role: string }> };
    }

    console.log('listOrgs - Querying memberships for userId:', user.id);
    
    let memberships;
    try {
      memberships = await this.prisma.organizationUser.findMany({
        where: { userId: user.id },
        include: { 
          organization: true
        },
        orderBy: { organizationId: 'asc' },
      });
      console.log('listOrgs - Memberships found:', memberships?.length || 0);
    } catch (error) {
      console.error('listOrgs - Error querying memberships:', error);
      throw error;
    }

    return {
      items: memberships.map((m) => ({ id: m.organization.id, name: m.organization.name, role: m.role })),
    };
  }
}
