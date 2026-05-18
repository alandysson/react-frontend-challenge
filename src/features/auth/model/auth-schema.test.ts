import { describe, expect, it } from 'vitest';
import { loginSchema } from './auth-schema';

describe('loginSchema', () => {
  it('aceita credenciais válidas', () => {
    const result = loginSchema.safeParse({
      email: 'curador@cinedash.app',
      password: 'segura123',
    });
    expect(result.success).toBe(true);
  });

  it('rejeita email vazio', () => {
    const result = loginSchema.safeParse({ email: '', password: 'segura123' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.email).toBeDefined();
    }
  });

  it('rejeita email inválido', () => {
    const result = loginSchema.safeParse({ email: 'sem-arroba', password: 'segura123' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.email?.[0]).toMatch(/inválido/i);
    }
  });

  it('rejeita senha com 6 ou menos caracteres', () => {
    const result = loginSchema.safeParse({
      email: 'curador@cinedash.app',
      password: '123456',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password?.[0]).toMatch(/mais de 6/i);
    }
  });

  it('aceita senha com 7 caracteres', () => {
    const result = loginSchema.safeParse({
      email: 'curador@cinedash.app',
      password: '1234567',
    });
    expect(result.success).toBe(true);
  });
});
