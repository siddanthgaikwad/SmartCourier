import axios from 'axios';
import { AGENT_TOKEN_KEY } from '../utils/auth';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';
const PUBLIC_AUTH_PATHS = ['/auth/login', '/auth/forgot-password', '/auth/reset-password'];

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const url = config.url || '';
  const isPublic = PUBLIC_AUTH_PATHS.some((path) => url.startsWith(path));
  const token = localStorage.getItem(AGENT_TOKEN_KEY);
  if (token && !isPublic) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface Delivery {
  id: string;
  trackingNumber: string;
  senderName: string;
  receiverName: string;
  senderPhone?: string | null;
  senderAddress?: { street?: string; city?: string; state?: string; zipCode?: string } | null;
  receiverPhone?: string | null;
  receiverAddress?: { street?: string; city?: string; state?: string; zipCode?: string } | null;
  status: string;
  price?: number;
  paymentStatus?: string;
  packageDetails?: { weight?: number; description?: string };
  createdAt?: string;
}

export interface ActivityItem {
  id: number | string;
  action: string;
  entityType: string;
  entityId: string | number;
  details: string;
  createdAt: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  role: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

const unwrap = (data: unknown) => (data as { data?: unknown })?.data ?? data;

export const deliveryService = {
  getAgentDeliveries: async (): Promise<Delivery[]> => {
    const response = await api.get('/deliveries/agent/my');
    const data = unwrap(response.data);
    return Array.isArray(data) ? (data as Delivery[]) : [];
  },
  updateDeliveryStatus: async (trackingNumber: string, status: string): Promise<void> => {
    await api.put(`/deliveries/${trackingNumber}/status?status=${encodeURIComponent(status)}`);
  },
};

export const activityService = {
  getMyActivity: async (): Promise<ActivityItem[]> => {
    const response = await api.get('/auth/my-activity');
    const data = unwrap(response.data);
    return Array.isArray(data) ? (data as ActivityItem[]) : [];
  },
};

export const profileService = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get('/auth/profile');
    return unwrap(response.data) as UserProfile;
  },
  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await api.put('/auth/profile', data);
    return unwrap(response.data) as UserProfile;
  },
};
