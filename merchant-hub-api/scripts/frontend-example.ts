export type Merchant = { id: string; businessName: string; contactEmail: string; updatedAt: string };
export type ProfileInput = Pick<Merchant, 'businessName' | 'contactEmail'>;
export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public errors?: Record<string, string[]>) { super(message); }
}
const BASE_URL = 'http://localhost:4000/api';
async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${BASE_URL}${path}`, { ...options, headers, credentials: 'include' });
  const result = await response.json();
  if (!response.ok) throw new ApiError(response.status, result.code, result.message, result.errors);
  return result as T;
}
export const login = (email: string, password: string) => api<{ success: true; data: Merchant; expiresAt: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
export const getSession = () => api<{ success: true; data: Merchant; expiresAt: string }>('/auth/session');
export const getProfile = () => api<{ success: true; data: Merchant }>('/merchants/me');
export const updateProfile = (input: ProfileInput) => api<{ success: true; data: Merchant; message: string }>('/merchants/me', { method: 'PATCH', body: JSON.stringify(input) });
export const logout = () => api<{ success: true; message: string }>('/auth/logout', { method: 'POST' });
