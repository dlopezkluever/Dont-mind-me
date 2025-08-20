import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { verifyJwt } from '../auth/jwks';

@Injectable()
export class BearerAuthGuard implements CanActivate {
	private readonly logger = new Logger(BearerAuthGuard.name);
	async canActivate(context: ExecutionContext): Promise<boolean> {
		const req = context.switchToHttp().getRequest();
		const auth = req.headers['authorization'] as string | undefined;
		if (!auth || !auth.startsWith('Bearer ')) {
			throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Missing or invalid bearer token' });
		}
		const token = auth.slice('Bearer '.length);
		const issuer = process.env.COGNITO_ISSUER as string | undefined;
		if (!issuer) {
			throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Auth not configured' });
		}
		try {
			const verified = await verifyJwt(token, { issuer });
			// Derive orgId from custom claim if present
			req.user = verified.payload;
			req.organizationId =
				(verified.payload['custom:org_id'] as string | undefined) || (verified.payload.org_id as string | undefined);
			return true;
		} catch (e: any) {
			this.logger.error(`JWT verification failed: ${e?.message || e}`, e?.stack);
			throw new UnauthorizedException({ code: 'UNAUTHORIZED', message: 'Invalid token' });
		}
	}
} 