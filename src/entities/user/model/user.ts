export interface User {
  id: string;
  email: string;
  name: string;
}

export function makeUserFromEmail(email: string): User {
  const namePart = email.split('@')[0] ?? 'curador';
  const name = namePart
    .replace(/[._-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
  return {
    id: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : email,
    email,
    name: name || 'Curador',
  };
}
