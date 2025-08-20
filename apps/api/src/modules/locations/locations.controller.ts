import { ApiBearerAuth, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, BadRequestException } from '@nestjs/common';
import { BearerAuthGuard } from '../../common/guards/auth.guard';
import { PrismaService } from '../../common/providers/prisma.service';
import { IsBoolean, IsOptional, IsString, Matches, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class CreateLocationDto {
  @ApiProperty({ description: 'Location name', example: 'Main Location' })
  @IsString()
  @MinLength(1)
  name!: string;

  @ApiPropertyOptional({ description: 'Mark as primary location' })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @ApiPropertyOptional({ description: 'Phone number in E.164 format', example: '+15551234567' })
  @IsOptional()
  @IsString()
  @Matches(/^\+[1-9]\d{7,19}$/)
  phoneNumber?: string;

  @ApiProperty({ description: 'Street address line 1' })
  @IsString()
  @MinLength(1)
  addressLine1!: string;

  @ApiPropertyOptional({ description: 'Street address line 2' })
  @IsOptional()
  @IsString()
  addressLine2?: string;

  @ApiProperty({ description: 'City' })
  @IsString()
  @MinLength(1)
  city!: string;

  @ApiProperty({ description: 'State code', example: 'CA' })
  @IsString()
  @MinLength(2)
  state!: string;

  @ApiProperty({ description: 'Postal code', example: '94102' })
  @IsString()
  @MinLength(3)
  postalCode!: string;

  @ApiPropertyOptional({ description: 'Country code', example: 'US' })
  @IsOptional()
  @IsString()
  country?: string;
}

class UpdateLocationDto extends CreateLocationDto {}

@ApiTags('Locations')
@ApiBearerAuth()
@UseGuards(BearerAuthGuard)
@Controller('orgs/:orgId/locations')
export class LocationsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  @ApiParam({ name: 'orgId' })
  @ApiOkResponse({ description: 'List locations' })
  async list(@Param('orgId') orgId: string) {
    const items = await this.prisma.location.findMany({ where: { organizationId: orgId }, orderBy: [{ isPrimary: 'desc' }, { name: 'asc' }] });
    return { items };
  }

  @Post()
  @ApiParam({ name: 'orgId' })
  @ApiOkResponse({ description: 'Create location' })
  async create(@Param('orgId') orgId: string, @Body() body: CreateLocationDto) {
    if (!body.name?.trim()) throw new BadRequestException('name required');
    const loc = await this.prisma.$transaction(async (tx) => {
      if (body.isPrimary) {
        await tx.location.updateMany({ where: { organizationId: orgId, isPrimary: true }, data: { isPrimary: false } });
      }
      const created = await tx.location.create({
        data: {
          organizationId: orgId,
          name: body.name.trim(),
          isPrimary: Boolean(body.isPrimary),
          phoneNumber: body.phoneNumber || undefined,
          addressLine1: body.addressLine1,
          addressLine2: body.addressLine2 || undefined,
          city: body.city,
          state: body.state,
          postalCode: body.postalCode,
          country: body.country || 'US',
        },
      });
      return created;
    });
    return loc;
  }

  @Patch(':id')
  @ApiParam({ name: 'orgId' })
  async update(@Param('orgId') orgId: string, @Param('id') id: string, @Body() body: UpdateLocationDto) {
    const updated = await this.prisma.$transaction(async (tx) => {
      if (body.isPrimary) {
        await tx.location.updateMany({ where: { organizationId: orgId, isPrimary: true }, data: { isPrimary: false } });
      }
      return tx.location.update({
        where: { id },
        data: {
          name: body.name?.trim() || undefined,
          isPrimary: body.isPrimary ?? undefined,
          phoneNumber: body.phoneNumber || undefined,
          addressLine1: body.addressLine1 || undefined,
          addressLine2: body.addressLine2 || undefined,
          city: body.city || undefined,
          state: body.state || undefined,
          postalCode: body.postalCode || undefined,
          country: body.country || undefined,
        },
      });
    });
    return updated;
  }

  @Delete(':id')
  async remove(@Param('orgId') orgId: string, @Param('id') id: string) {
    const loc = await this.prisma.location.findUnique({ where: { id } });
    if (!loc || loc.organizationId !== orgId) throw new BadRequestException('invalid location');
    if (loc.isPrimary) throw new BadRequestException('cannot delete primary location');
    await this.prisma.location.delete({ where: { id } });
    return { ok: true };
  }
}

