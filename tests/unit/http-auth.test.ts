import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runHttp } from '../../src/http-server.js';

const AUTH_VARS = [
  'MCP_API_KEY',
  'OIDC_INTROSPECTION_URL',
  'OIDC_CLIENT_ID',
  'OIDC_CLIENT_SECRET',
  'ALLOW_NO_AUTH',
];

// The auth check runs before the Trello config is loaded and before the port is opened,
// so reaching loadTrelloConfig means "would start".
const wouldStart = new Error('would start');
const start = () =>
  runHttp({ loadTrelloConfig: () => Promise.reject(wouldStart), mcpServer: {} } as never);

describe('HTTP transport fails closed', () => {
  beforeEach(() => AUTH_VARS.forEach((name) => vi.stubEnv(name, '')));
  afterEach(() => vi.unstubAllEnvs());

  it('refuses to start without any auth', async () => {
    await expect(start()).rejects.toThrow('refusing to start');
  });

  it('refuses to start with incomplete OIDC', async () => {
    vi.stubEnv('OIDC_INTROSPECTION_URL', 'http://127.0.0.1:9/');
    vi.stubEnv('OIDC_CLIENT_ID', 'x');
    await expect(start()).rejects.toThrow('refusing to start');
  });

  it('starts with a static key', async () => {
    vi.stubEnv('MCP_API_KEY', 'secret');
    await expect(start()).rejects.toBe(wouldStart);
  });

  it('starts with complete OIDC', async () => {
    vi.stubEnv('OIDC_INTROSPECTION_URL', 'http://127.0.0.1:9/');
    vi.stubEnv('OIDC_CLIENT_ID', 'x');
    vi.stubEnv('OIDC_CLIENT_SECRET', 'y');
    await expect(start()).rejects.toBe(wouldStart);
  });

  it('starts without auth only when asked to', async () => {
    vi.stubEnv('ALLOW_NO_AUTH', 'true');
    await expect(start()).rejects.toBe(wouldStart);
  });
});
