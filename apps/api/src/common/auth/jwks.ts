import { createRemoteJWKSet, jwtVerify, JWTPayload } from 'jose';

export interface VerifiedToken {
  payload: JWTPayload & { sub: string; token_use?: string; client_id?: string; 'cognito:username'?: string; org_id?: string; 'custom:org_id'?: string };
}

// Cache JWKS per issuer to support multiple issuers if needed
const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

export async function verifyJwt(token: string, options: { issuer: string; audience?: string }) {
  const issuer = (options.issuer || '').replace(/\/$/, '');
  let jwks = jwksCache.get(issuer);
  if (!jwks) {
    // Construct pool-scoped JWKS URL robustly regardless of trailing slash
    const jwksUrl = `${issuer}/.well-known/jwks.json`;
    jwks = createRemoteJWKSet(new URL(jwksUrl));
    jwksCache.set(issuer, jwks);
  }
  const result = await jwtVerify(token, jwks, {
    issuer,
    audience: options.audience,
  });
  return result as VerifiedToken;
}
