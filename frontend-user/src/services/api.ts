import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('user_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export interface TrackingEvent {
  id: string;
  trackingNumber: string;
  status: string;
  location: string;
  timestamp: string;
  message: string;
  proofImagePath?: string;
  deliveryNote?: string;
}

export interface TrackingData {
  trackingNumber: string;
  currentStatus: string;
  events: TrackingEvent[];
}

export interface Delivery {
  id: string;
  trackingNumber: string;
  senderName: string;
  senderPhone?: string | null;
  senderAddress?: { street?: string; city?: string; state?: string; zipCode?: string } | null;
  receiverName: string;
  receiverPhone?: string | null;
  receiverAddress?: { street?: string; city?: string; state?: string; zipCode?: string } | null;
  status: string;
  price: number;
  paymentMethod: string;
  paymentStatus: string;
  assignedAgentId?: number | null;
  assignedAgentName?: string | null;
  packageDetails: {
    weight: number;
    description: string;
  };
  createdAt: string;
}

/** Privacy-safe customer shipment update (no employee/actor details). */
export interface ActivityItem {
  id: number | string;
  action: string;
  trackingNumber: string;
  message: string;
  createdAt: string;
}

export interface Invoice {
  invoiceNumber: string;
  trackingNumber: string;
  amount: number;
  weightKg: number;
  paymentMethod: string;
  paymentStatus: string;
  senderName: string;
  senderPhone?: string | null;
  senderStreet?: string | null;
  senderCity?: string | null;
  senderState?: string | null;
  senderZipCode?: string | null;
  receiverName: string;
  receiverPhone?: string | null;
  receiverStreet?: string | null;
  receiverCity?: string | null;
  receiverState?: string | null;
  receiverZipCode?: string | null;
  description: string;
  createdAt: string;
  paidAt: string | null;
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
  profileImagePath: string;
}

export const trackingService = {
  getTrackingDetails: async (trackingNumber: string): Promise<TrackingData> => {
    const response = await api.get(`/tracking/${trackingNumber}`);
    const events = response.data?.data || response.data;
    
    if (Array.isArray(events) && events.length > 0) {
      return {
        trackingNumber: events[0].trackingNumber,
        currentStatus: events[0].status,
        events: events
      };
    }
    
    return events;
  },
};

export const deliveryService = {
  getMyDeliveries: async (): Promise<Delivery[]> => {
    const response = await api.get('/deliveries/my');
    return response.data?.data || response.data;
  },
  getMyActiveDeliveries: async (): Promise<Delivery[]> => {
    const response = await api.get('/deliveries/my/active');
    return response.data?.data || response.data;
  },
  getMyDeliveredDeliveries: async (): Promise<Delivery[]> => {
    const response = await api.get('/deliveries/my/delivered');
    return response.data?.data || response.data;
  },
  getDeliveryByTrackingNumber: async (trackingNumber: string): Promise<Delivery> => {
    const response = await api.get(`/deliveries/${trackingNumber}`);
    return response.data?.data || response.data;
  },
  createDelivery: async (deliveryData: any): Promise<Delivery> => {
    const response = await api.post('/deliveries', deliveryData);
    return response.data?.data || response.data;
  }
};

const SHIPMENT_ACTIVITY_ACTIONS = ['SHIPMENT_CREATED', 'STATUS_CHANGED', 'DELIVERED'];

export const activityService = {
  getMyActivity: async (): Promise<ActivityItem[]> => {
    const response = await api.get('/auth/my-activity');
    const data = response.data?.data || response.data;
    if (!Array.isArray(data)) return [];
    // Only real shipment updates: legacy generic rows without a tracking
    // number (or with a non-shipment action) never show, so a customer
    // with no shipments sees the empty state.
    return data.filter(
      (item: ActivityItem) =>
        SHIPMENT_ACTIVITY_ACTIONS.includes(item?.action) &&
        typeof item?.trackingNumber === 'string' &&
        item.trackingNumber.trim() !== ''
    );
  }
};

export const invoiceService = {
  getInvoice: async (trackingNumber: string): Promise<Invoice> => {
    const response = await api.get(`/deliveries/${trackingNumber}/invoice`);
    return response.data?.data || response.data;
  }
};

export const profileService = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get('/auth/profile');
    return response.data?.data || response.data;
  },
  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await api.put('/auth/profile', data);
    return response.data?.data || response.data;
  },
  uploadProfileImage: async (file: File): Promise<UserProfile> => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/auth/profile/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data?.data || response.data;
  },
  deleteProfileImage: async (): Promise<UserProfile> => {
    const response = await api.delete('/auth/profile/image');
    return response.data?.data || response.data;
  }
};

export const authService = {
  verifyOtp: async (email: string, otp: string) => {
    const response = await api.post(`/auth/verify-otp?email=${encodeURIComponent(email)}&otp=${encodeURIComponent(otp)}`);
    return response.data?.data || response.data;
  },
  resendOtp: async (email: string) => {
    const response = await api.post(`/auth/resend-otp?email=${encodeURIComponent(email)}`);
    return response.data?.data || response.data;
  }
};

export type FeedbackType = 'FEEDBACK' | 'ISSUE';
export type FeedbackStatus = 'OPEN' | 'RESOLVED';

export interface FeedbackRequest {
  type: FeedbackType;
  rating?: number;
  subject: string;
  message: string;
  trackingNumber?: string;
}

export interface FeedbackSubmission {
  id: number | string;
  type: FeedbackType;
  rating?: number | null;
  subject: string;
  message: string;
  trackingNumber?: string | null;
  status: FeedbackStatus | string;
  createdAt: string;
}

export const feedbackService = {
  submit: async (data: FeedbackRequest): Promise<FeedbackSubmission> => {
    const response = await api.post('/feedback', data);
    return response.data?.data || response.data;
  },
  getMine: async (): Promise<FeedbackSubmission[]> => {
    const response = await api.get('/feedback/my');
    const data = response.data?.data || response.data;
    return Array.isArray(data) ? data : [];
  }
};
