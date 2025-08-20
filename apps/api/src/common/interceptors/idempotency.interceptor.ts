import { CallHandler, ExecutionContext, Injectable, NestInterceptor, BadRequestException } from '@nestjs/common';
import { Observable, from } from 'rxjs';
import { PrismaService } from '../providers/prisma.service';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  constructor(private readonly prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    if (req.method !== 'POST') {
      return next.handle();
    }
    // Exempt provider webhooks from idempotency key requirement
    const path = (req.originalUrl || req.url || '') as string;
    if (path.startsWith('/v1/webhooks/')) {
      return next.handle();
    }
    const key = (req.headers['idempotency-key'] as string | undefined)?.trim();
    if (!key) {
      throw new BadRequestException({ code: 'BAD_REQUEST', message: 'Missing Idempotency-Key header' });
    }

    return from(this.ensureKeyForRequest(req, key, path)).pipe(() => next.handle());
  }

  private async ensureKeyForRequest(req: any, key: string, path: string) {
    // Preferred: controller/middleware sets req.organizationId to the DB UUID.
    let organizationId: string | undefined = req.organizationId as string | undefined;

    // Fallbacks: resolve from route params or headers if not set
    if (!organizationId) {
      const candidate = (req.params?.orgId || req.headers['x-organization-id'] || req.headers['x-org-id']) as string | undefined;
      if (candidate) {
        // Resolve by id only (schema has no slug)
        const org = await this.prisma.organization.findUnique({
          where: { id: candidate },
          select: { id: true },
        });
        organizationId = org?.id;
      }
    }

    // If the route is org-scoped but we still don't have an org, return a clear 400
    if (!organizationId && path.startsWith('/v1/orgs/')) {
      throw new BadRequestException({ code: 'BAD_REQUEST', message: 'Missing or invalid organization context' });
    }

    // If no org context at all (non-org-scoped route), skip persisting the key to avoid FK issues
    if (!organizationId) return;

    await this.prisma.idempotencyKey.upsert({
      where: { organizationId_key: { organizationId, key } },
      create: { organizationId, key },
      update: {},
    });
  }
}
