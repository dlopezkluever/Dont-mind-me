import { Injectable, CanActivate, ExecutionContext, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../providers/prisma.service';

@Injectable()
export class OrgAccessGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    // Get user info from JWT (already validated by BearerAuthGuard)
    const sub = request?.user?.sub || request?.user?.username;
    const email = request?.user?.email?.toLowerCase();
    
    if (!sub && !email) {
      throw new ForbiddenException('No user identity found');
    }

    // Get orgId from header or path params
    let orgId = request.headers['x-organization-id'] || 
                request.headers['x-org-id'] ||
                request.params?.orgId;

    // Build user query
    const whereClause: any = {};
    if (sub && email) {
      whereClause.OR = [{ cognitoSub: sub }, { email }];
    } else if (sub) {
      whereClause.cognitoSub = sub;
    } else if (email) {
      whereClause.email = email;
    }

    // Find user first
    const user = await this.prisma.user.findFirst({
      where: whereClause,
      select: { id: true, email: true }
    });

    if (!user) {
      throw new ForbiddenException('User not found');
    }

    // Now find user's organizations
    const memberships = await this.prisma.organizationUser.findMany({
      where: { 
        userId: user.id,
        organization: {
          status: 'active'
        }
      },
      include: {
        organization: true
      }
    });

    if (memberships.length === 0) {
      throw new ForbiddenException('User is not a member of any organization');
    }

    // If no orgId provided, use the first organization
    if (!orgId) {
      // For single-org users, auto-select their org
      if (memberships.length === 1) {
        orgId = memberships[0].organizationId;
      } else {
        // For multi-org users, require explicit selection
        throw new BadRequestException(
          'Multiple organizations found. Please specify X-Organization-Id header'
        );
      }
    }

    // Verify user has access to the requested org
    const membership = memberships.find(m => m.organizationId === orgId);
    
    if (!membership) {
      throw new ForbiddenException(
        `You do not have access to organization ${orgId}`
      );
    }

    // Attach validated orgId and user info to request for downstream use
    request.validatedOrgId = orgId;
    request.validatedUserId = user.id;
    request.userOrganizations = memberships.map(m => ({
      id: m.organizationId,
      name: m.organization.name,
      role: m.role
    }));

    return true;
  }
}