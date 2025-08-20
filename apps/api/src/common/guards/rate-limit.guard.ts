import { CanActivate, ExecutionContext, HttpException, Injectable } from '@nestjs/common';
import { LRUCache } from 'lru-cache';

interface Bucket { tokens: number; lastRefill: number }

const cache = new LRUCache<string, Bucket>({ max: 10000, ttl: 1000 * 60 * 10 });
const REFILL_RATE = 5; // tokens per second (example; tune per endpoint)
const BURST = 50; // max tokens

@Injectable()
export class RateLimitGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const orgId = (req.organizationId as string | undefined) ?? 'anon';
    const userSub = (req.user?.sub as string | undefined) ?? 'anon';
    const key = `${orgId}:${userSub}`;
    const now = Date.now();

    let bucket = cache.get(key);
    if (!bucket) {
      bucket = { tokens: BURST, lastRefill: now };
      cache.set(key, bucket);
    }

    const elapsedSec = (now - bucket.lastRefill) / 1000;
    bucket.tokens = Math.min(BURST, bucket.tokens + elapsedSec * REFILL_RATE);
    bucket.lastRefill = now;

    if (bucket.tokens < 1) {
      throw new HttpException({ code: 'TOO_MANY_REQUESTS', message: 'Rate limit exceeded' } as any, 429);
    }

    bucket.tokens -= 1;
    const res = context.switchToHttp().getResponse();
    res.header('X-RateLimit-Limit', BURST.toString());
    res.header('X-RateLimit-Remaining', Math.floor(bucket.tokens).toString());
    return true;
  }
} 