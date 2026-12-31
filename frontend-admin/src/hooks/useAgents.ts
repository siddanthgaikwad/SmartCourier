import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

export interface AgentUser {
  id: number;
  username: string;
  email: string;
  role: string;
  active?: boolean;
  createdAt?: string;
}

const normalize = (u: any): AgentUser => ({
  id: u.id,
  username: u.username || u.name || '',
  email: u.email || '',
  role: u.role || '',
  active: u.active,
  createdAt: u.createdAt || u.createdDate,
});

/**
 * Lists delivery agents. Uses GET /auth/users and filters
 * ROLE_DELIVERY_AGENT client-side; falls back to the existing
 * GET /admin/users endpoint if /auth/users is unavailable.
 */
export const fetchAgents = async (): Promise<AgentUser[]> => {
  let data: any;
  try {
    const res = await api.get('/auth/users');
    data = res.data?.data ?? res.data;
  } catch {
    const res = await api.get('/admin/users');
    data = res.data?.data ?? res.data;
  }
  const users = Array.isArray(data) ? data : [];
  return users.map(normalize).filter((u) => u.role === 'ROLE_DELIVERY_AGENT');
};

export const useAgents = () => {
  const [agents, setAgents] = useState<AgentUser[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setAgents(await fetchAgents());
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch delivery agents');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { agents, loading, refresh };
};
