import { Body, Controller, Post, Req, UseGuards, BadRequestException, Patch, Param, ForbiddenException, NotFoundException, Logger, InternalServerErrorException } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOkResponse, ApiTags, ApiParam } from '@nestjs/swagger';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { PrismaService } from '../../common/providers/prisma.service';
import { SecretsService } from '../../common/providers/secrets.service';
import { CreateOrgDto } from './dto/create-org.dto';

function isE164(v?: string) {
  return typeof v === 'string' && /^\+[1-9]\d{7,19}$/.test(v);
}

@ApiTags('Organizations')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('orgs')
export class OrganizationsController {
  private readonly logger = new Logger(OrganizationsController.name);
  
  constructor(
    private readonly prisma: PrismaService,
    private readonly secrets: SecretsService
  ) {}

  @Post()
  @ApiOkResponse({ description: 'Create an organization and add the current user as owner' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {}
    },
  })
  async create(@Body() body: CreateOrgDto, @Req() req: any) {
    try {
      this.logger.log(`Creating organization - body: ${JSON.stringify(body)}, user: ${req?.user?.email || req?.user?.sub}`);
      
      const requestedName = (body.name || '').trim();
      const name = requestedName || `New Organization ${new Date().toISOString().slice(0,10)}`;

      // Identify current user from JWT claims
      const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
      const email = (req?.user?.email as string | undefined)?.toLowerCase();
      
      this.logger.log(`User identification - sub: ${sub}, email: ${email}`);
      
      if (!sub && !email) {
        this.logger.error('User identity missing from JWT');
        throw new BadRequestException('user identity missing');
      }

      // Upsert user
      this.logger.log('Upserting user...');
      const user = await this.prisma.user.upsert({
        where: email ? { email } : { cognitoSub: sub! },
        update: { cognitoSub: sub || undefined },
        create: { email: email || `user-${Date.now()}@placeholder.local`, cognitoSub: sub || `pending-${Date.now()}` },
        select: { id: true },
      });
      this.logger.log(`User upserted with id: ${user.id}`);

      // Create organization
      this.logger.log(`Creating organization with name: ${name}`);
      const org = await this.prisma.organization.create({
        data: {
          name,
          status: 'active',
          industry: body.industry || undefined,
          businessType: body.businessType || undefined,
          description: body.description || undefined,
          website: body.website || undefined,
        },
        select: { id: true, name: true, status: true, createdAt: true },
      });
      this.logger.log(`Organization created with id: ${org.id}`);

      // Add membership as owner
      this.logger.log('Adding user as owner...');
      await this.prisma.organizationUser.create({
        data: { organizationId: org.id, userId: user.id, role: 'owner' },
      });

      // Create placeholder Twilio secrets in AWS Secrets Manager
      try {
        this.logger.log(`Creating placeholder Twilio secrets for org ${org.id} in AWS Secrets Manager...`);
        await this.secrets.setTwilioSecretsForOrg(org.id, {
          accountSid: 'placeholder_account_sid',
          apiKeySid: 'placeholder_api_key_sid',
          apiKeySecret: 'placeholder_api_key_secret',
          authToken: 'placeholder_auth_token',
          appSid: 'placeholder_app_sid',
          callerId: '+10000000000',
        });
        this.logger.log(`Successfully created placeholder secrets for org ${org.id}`);
      } catch (secretsError: any) {
        // Log error but don't fail the org creation
        this.logger.error(`Failed to create placeholder secrets for org ${org.id}`, {
          error: secretsError?.message || String(secretsError),
          stack: secretsError?.stack,
        });
        // Continue without failing - secrets can be set later via the separate endpoint
      }

      // Optionally attach initial phone number as channels
      let channelVoice: { id: string; type: string; externalId: string } | undefined;
      let channelSms: { id: string; type: string; externalId: string } | undefined;
      if (body.phoneNumber) {
        this.logger.log(`Creating phone channels for: ${body.phoneNumber}`);
        if (!isE164(body.phoneNumber)) throw new BadRequestException('phoneNumber must be E.164');
        channelVoice = await this.prisma.channel.create({
          data: { organizationId: org.id, type: 'voice', externalId: body.phoneNumber, status: 'active' },
          select: { id: true, type: true, externalId: true },
        });
        channelSms = await this.prisma.channel.create({
          data: { organizationId: org.id, type: 'sms', externalId: body.phoneNumber, status: 'active' },
          select: { id: true, type: true, externalId: true },
        });
      }

      this.logger.log('Organization creation successful');
      return {
        organization: org,
        membership: { role: 'owner' },
        channels: [channelVoice, channelSms].filter(Boolean),
      };
    } catch (error: any) {
      this.logger.error('Failed to create organization', {
        error: error?.message || String(error),
        stack: error?.stack,
        code: error?.code,
        meta: error?.meta,
      });
      
      // Check for specific Prisma errors
      if (error?.code === 'P2002') {
        throw new BadRequestException('Organization or user already exists with these details');
      }
      
      if (error instanceof BadRequestException) {
        throw error;
      }
      
      throw new InternalServerErrorException('Failed to create organization. Please try again.');
    }
  }

  @Patch(':orgId/members/:userId')
  @ApiOkResponse({ description: 'Update member role in organization' })
  @ApiParam({ name: 'orgId', description: 'Organization ID' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        role: { type: 'string', enum: ['owner', 'admin', 'member'], description: 'New role for the user' },
      },
      required: ['role'],
    },
  })
  async updateMemberRole(
    @Param('orgId') orgId: string,
    @Param('userId') userId: string,
    @Body() body: { role: string },
    @Req() req: any
  ) {
    const { role } = body;

    if (!['owner', 'admin', 'member'].includes(role)) {
      throw new BadRequestException('Invalid role. Must be owner, admin, or member');
    }

    // Get current user
    const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
    const email = (req?.user?.email as string | undefined)?.toLowerCase();
    if (!sub && !email) throw new BadRequestException('user identity missing');

    const currentUser = await this.prisma.user.findFirst({
      where: email ? { email } : { cognitoSub: sub! },
      select: { id: true },
    });

    if (!currentUser) {
      throw new BadRequestException('Current user not found');
    }

    // Check if current user has permission to change roles (must be owner)
    const currentMembership = await this.prisma.organizationUser.findUnique({
      where: {
        organizationId_userId: {
          organizationId: orgId,
          userId: currentUser.id,
        },
      },
    });

    if (!currentMembership || currentMembership.role !== 'owner') {
      throw new ForbiddenException('Only organization owners can change member roles');
    }

    // Check if target user exists in the organization
    const targetMembership = await this.prisma.organizationUser.findUnique({
      where: {
        organizationId_userId: {
          organizationId: orgId,
          userId: userId,
        },
      },
      include: { user: true, organization: true },
    });

    if (!targetMembership) {
      throw new NotFoundException('User is not a member of this organization');
    }

    // Update the role
    const updated = await this.prisma.organizationUser.update({
      where: {
        organizationId_userId: {
          organizationId: orgId,
          userId: userId,
        },
      },
      data: { role },
      include: { user: true, organization: true },
    });

    return {
      userId: updated.userId,
      organizationId: updated.organizationId,
      role: updated.role,
      user: {
        id: updated.user.id,
        email: updated.user.email,
      },
      message: 'Member role updated successfully',
    };
  }

  @Post(':orgId/transfer-ownership')
  @ApiOkResponse({ description: 'Transfer organization ownership to another member' })
  @ApiParam({ name: 'orgId', description: 'Organization ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        newOwnerId: { type: 'string', description: 'User ID of the new owner' },
      },
      required: ['newOwnerId'],
    },
  })
  async transferOwnership(
    @Param('orgId') orgId: string,
    @Body() body: { newOwnerId: string },
    @Req() req: any
  ) {
    const { newOwnerId } = body;

    // Get current user
    const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
    const email = (req?.user?.email as string | undefined)?.toLowerCase();
    if (!sub && !email) throw new BadRequestException('user identity missing');

    const currentUser = await this.prisma.user.findFirst({
      where: email ? { email } : { cognitoSub: sub! },
      select: { id: true },
    });

    if (!currentUser) {
      throw new BadRequestException('Current user not found');
    }

    // Check if current user is the owner
    const currentOwnership = await this.prisma.organizationUser.findUnique({
      where: {
        organizationId_userId: {
          organizationId: orgId,
          userId: currentUser.id,
        },
      },
    });

    if (!currentOwnership || currentOwnership.role !== 'owner') {
      throw new ForbiddenException('Only the current owner can transfer ownership');
    }

    // Check if new owner exists and is a member
    const newOwnerMembership = await this.prisma.organizationUser.findUnique({
      where: {
        organizationId_userId: {
          organizationId: orgId,
          userId: newOwnerId,
        },
      },
      include: { user: true },
    });

    if (!newOwnerMembership) {
      throw new NotFoundException('New owner must be an existing member of the organization');
    }

    // Perform the ownership transfer in a transaction
    const result = await this.prisma.$transaction(async (tx) => {
      // Update current owner to admin
      await tx.organizationUser.update({
        where: {
          organizationId_userId: {
            organizationId: orgId,
            userId: currentUser.id,
          },
        },
        data: { role: 'admin' },
      });

      // Update new owner
      const newOwner = await tx.organizationUser.update({
        where: {
          organizationId_userId: {
            organizationId: orgId,
            userId: newOwnerId,
          },
        },
        data: { role: 'owner' },
        include: { user: true, organization: true },
      });

      return newOwner;
    });

    return {
      organizationId: result.organizationId,
      previousOwner: {
        userId: currentUser.id,
        newRole: 'admin',
      },
      newOwner: {
        userId: result.userId,
        email: result.user.email,
        role: result.role,
      },
      message: 'Ownership transferred successfully',
    };
  }

  @Patch(':orgId')
  @ApiOkResponse({ description: 'Update organization details' })
  @ApiParam({ name: 'orgId', description: 'Organization ID' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Organization name' },
        status: { type: 'string', enum: ['active', 'inactive'], description: 'Organization status' },
        industry: { type: 'string', description: 'Industry' },
        businessType: { type: 'string', description: 'Business type' },
        description: { type: 'string', description: 'Description' },
        website: { type: 'string', description: 'Website URL' },
      },
    },
  })
  async updateOrganization(
    @Param('orgId') orgId: string,
    @Body() body: Partial<{ name: string; status: string; industry: string; businessType: string; description: string; website: string }>,
    @Req() req: any
  ) {
    // Get current user
    const sub = (req?.user?.sub as string | undefined) || (req?.user?.username as string | undefined);
    const email = (req?.user?.email as string | undefined)?.toLowerCase();
    if (!sub && !email) throw new BadRequestException('user identity missing');

    const currentUser = await this.prisma.user.findFirst({
      where: email ? { email } : { cognitoSub: sub! },
      select: { id: true },
    });

    if (!currentUser) {
      throw new BadRequestException('Current user not found');
    }

    // Check if current user has permission (must be owner or admin)
    const membership = await this.prisma.organizationUser.findUnique({
      where: {
        organizationId_userId: {
          organizationId: orgId,
          userId: currentUser.id,
        },
      },
    });

    if (!membership || !['owner', 'admin'].includes(membership.role)) {
      throw new ForbiddenException('Only organization owners and admins can update organization details');
    }

    // Validate status if provided
    if (body.status && !['active', 'inactive'].includes(body.status)) {
      throw new BadRequestException('Invalid status. Must be active or inactive');
    }

    // Update organization
    const updated = await this.prisma.organization.update({
      where: { id: orgId },
      data: {
        ...body,
        updatedAt: new Date(),
      },
    });

    return {
      organization: updated,
      message: 'Organization updated successfully',
    };
  }
}

