import { convexTest } from 'convex-test';
import { registerCore, sessionIdentity } from '@convex-dev/auth/test';
import { registerPassword } from '@convex-dev/auth/components/password/test';
import { registerUsername } from '@convex-dev/auth/components/username/test';
import { register as registerRate } from '@convex-dev/rate-limiter/test';
import schema from '../convex/schema';

process.env.CONVEX_CLOUD_URL ??= 'https://test.convex.cloud'; process.env.CONVEX_SITE_URL ??= 'https://test.convex.site';
const modules = import.meta.glob('../convex/**/*.*s');
export function setup() {
  const t = convexTest(schema, modules);
  registerCore(t); registerPassword(t); registerUsername(t);
  registerRate(t, 'authPassword/rateLimiter'); registerRate(t);
  return t;
}
export { sessionIdentity };
