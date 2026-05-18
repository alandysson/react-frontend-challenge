import { describe, expect, it } from 'vitest';
import { makeUserFromEmail } from './user';

describe('makeUserFromEmail', () => {
  it('deriva nome a partir da parte local do email', () => {
    const user = makeUserFromEmail('joao.silva@cinedash.app');
    expect(user.email).toBe('joao.silva@cinedash.app');
    expect(user.name).toBe('Joao Silva');
    expect(user.id).toBeTruthy();
  });

  it('capitaliza tokens separados por hífen ou underline', () => {
    expect(makeUserFromEmail('maria_souza@x.com').name).toBe('Maria Souza');
    expect(makeUserFromEmail('ana-paula@x.com').name).toBe('Ana Paula');
  });

  it('usa fallback quando a parte local é vazia', () => {
    const user = makeUserFromEmail('@cinedash.app');
    expect(user.name).toBe('Curador');
  });
});
