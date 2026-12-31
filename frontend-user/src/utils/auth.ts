/**
 * Role helpers. There is no AuthContext in the user app: the JWT is
 * stored in localStorage under 'user_token' (see Login.tsx / api.ts)
 * and the role is read from its payload, same as Login.tsx does.
 */
export const getCurrentUserRole = (): string | null => {
  const token = localStorage.getItem('user_token');
  if (!token) return null;
  try {
    const payloadBase64 = token.split('.')[1];
    const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return payload.role || payload.roles?.[0] || null;
  } catch {
    return null;
  }
};
