import { createParamDecorator, ExecutionContext } from '@nestjs/common';
 
export const OrgId = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
	const request = ctx.switchToHttp().getRequest();
	// Use the validated orgId from OrgAccessGuard
	// Falls back to header for backwards compatibility (but should be validated by guard)
	const orgId = request.validatedOrgId || 
	              request.headers['x-organization-id'] || 
	              request.headers['x-org-id'];
	return typeof orgId === 'string' ? orgId : undefined;
}); 