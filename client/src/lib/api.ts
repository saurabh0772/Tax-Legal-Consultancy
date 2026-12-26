import type {
  ServiceItem,
  ArticleItem,
  FaqItem,
  ConsultationRecord,
  AdminStats,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error((data as { error?: string }).error || `Request failed (${res.status})`);
    (err as Error & { issues?: Record<string, string[]> }).issues = (
      data as { issues?: Record<string, string[]> }
    ).issues;
    throw err;
  }
  return data as T;
}

export async function fetchServices(): Promise<ServiceItem[]> {
  const data = await request<{ services: ServiceItem[] }>('/api/services');
  return data.services;
}

export async function fetchArticles(): Promise<ArticleItem[]> {
  const data = await request<{ articles: ArticleItem[] }>('/api/articles');
  return data.articles;
}

export async function fetchFaqs(): Promise<FaqItem[]> {
  const data = await request<{ faqs: FaqItem[] }>('/api/faqs');
  return data.faqs;
}

export interface ConsultationInput {
  fullName: string;
  email: string;
  phone: string;
  entityType: string;
  serviceCategory: string;
  serviceName?: string;
  preferredDate?: string;
  preferredMode: string;
  message: string;
}

export async function submitConsultation(input: ConsultationInput) {
  return request<{ referenceCode: string; status: string; message: string }>(
    '/api/consultations',
    {
      method: 'POST',
      body: JSON.stringify(input),
    }
  );
}

export async function lookupBookingStatus(refCode: string) {
  return request<{
    booking: {
      referenceCode: string;
      serviceCategory: string;
      serviceName: string;
      entityType: string;
      preferredDate: string;
      preferredMode: string;
      status: string;
      createdAt: string;
    };
  }>(`/api/consultations/status/${encodeURIComponent(refCode.trim().toUpperCase())}`);
}

export async function subscribeNewsletter(email: string) {
  return request<{ message: string }>('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

// Admin API
export async function adminLogin(email: string, password: string) {
  return request<{
    token: string;
    user: { id: number; email: string; name: string; role: string };
  }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchAdminStats(token: string) {
  return request<{ stats: AdminStats }>('/api/admin/stats', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchAdminConsultations(token: string, status?: string) {
  const qs = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  return request<{ consultations: ConsultationRecord[] }>(`/api/admin/consultations${qs}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function updateConsultation(
  token: string,
  id: number,
  payload: { status?: string; adminNotes?: string }
) {
  return request<{ success: boolean; id: number; status: string; adminNotes: string }>(
    `/api/admin/consultations/${id}`,
    {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteConsultation(token: string, id: number) {
  return request<{ success: boolean }>(`/api/admin/consultations/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchAdminNewsletter(token: string) {
  return request<{ subscribers: Array<{ id: number; email: string; createdAt: string }> }>(
    '/api/admin/newsletter',
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
}
