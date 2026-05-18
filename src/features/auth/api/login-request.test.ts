import { describe, expect, it } from 'vitest';
import { loginRequest } from './login-request';

describe('loginRequest', () => {
  it('retorna um usuário derivado do email e um token', async () => {
    const response = await loginRequest({ email: 'curador@cinedash.app', password: 'segura123' });
    expect(response.user.email).toBe('curador@cinedash.app');
    expect(response.user.name).toBeTruthy();
    expect(response.token).toMatch(/^cinedash\./);
  });

  it('gera tokens distintos em chamadas seguidas', async () => {
    const a = await loginRequest({ email: 'a@x.com', password: 'segura123' });
    const b = await loginRequest({ email: 'a@x.com', password: 'segura123' });
    expect(a.token).not.toBe(b.token);
  });
});
