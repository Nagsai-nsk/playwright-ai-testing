import { test, expect } from '@playwright/test';
import { api } from '../../src/data/test-data';

test.describe('DummyJSON auth API', () => {
  test('demo user can log in and receives a token', async ({ request }) => {
    const response = await request.post(`${api.baseUrl}/auth/login`, {
      data: api.demoUser,
    });
    expect(response.ok()).toBe(true);

    const body = await response.json();
    const token: unknown = body.accessToken ?? body.token;
    expect(typeof token).toBe('string');
    expect((token as string).length).toBeGreaterThan(10);
    expect(body.username).toBe(api.demoUser.username);
  });

  test('wrong password is rejected', async ({ request }) => {
    const response = await request.post(`${api.baseUrl}/auth/login`, {
      data: { username: api.demoUser.username, password: 'wrong-password' },
    });
    expect(response.status()).toBe(400);
  });
});
