import base from './vitest.config.mjs';

export default { ...base, test: { ...base.test, environment: 'node', include: ['tests/e2e.server.mjs'] } };
