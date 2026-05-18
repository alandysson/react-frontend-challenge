import type { LoginInput } from '../model/auth-schema';
import { makeUserFromEmail, type User } from '@/entities/user/model';

export interface LoginResponse {
  user: User;
  token: string;
}

function generateToken(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `cinedash.${crypto.randomUUID()}`;
  }
  return `cinedash.${Math.random().toString(36).slice(2)}.${Date.now()}`;
}

export async function loginRequest(input: LoginInput): Promise<LoginResponse> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  return {
    user: makeUserFromEmail(input.email),
    token: generateToken(),
  };
}
