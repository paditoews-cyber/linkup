import { Ratelimit } from '@upstash/ratelimit';
import { redis } from './redis';

// 5 Versuche pro 15 Minuten pro IP
export const authRatelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, '15m'),
  prefix: 'rl:auth',
});
