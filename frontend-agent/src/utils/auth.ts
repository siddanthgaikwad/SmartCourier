export const AGENT_TOKEN_KEY = 'agent_token';

export const getTokenRole = (token: string): string | null => {
  try {
    const payloadBase64 = token.split('.')[1];
    const base64 = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    return payload.role || payload.roles?.[0] || null;
  } catch {
    return null;
  }
};

export const isDeliveryAgent = (): boolean => {
  const token = localStorage.getItem(AGENT_TOKEN_KEY);
  return !!token && getTokenRole(token) === 'ROLE_DELIVERY_AGENT';
};

export const formatDateTime = (value?: string | null): string => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-IN');
};
