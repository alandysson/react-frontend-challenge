import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Informe o email' })
    .min(1, 'Informe o email')
    .email('Email inválido'),
  password: z
    .string({ required_error: 'Informe a senha' })
    .min(7, 'A senha deve ter mais de 6 caracteres'),
});

export type LoginInput = z.infer<typeof loginSchema>;
