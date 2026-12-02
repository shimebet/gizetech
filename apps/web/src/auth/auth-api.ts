export type AuthUser = { id: string; email: string; username: string; firstName?: string | null; lastName?: string | null; status: string };
export type AuthTokens = { accessToken: string; refreshToken: string; expiresIn: number; user: AuthUser };
export type RegisterInput = { email: string; username: string; password: string; firstName?: string; lastName?: string };
export class AuthApiError extends Error { readonly status: number; constructor(message: string, status: number) { super(message); this.status = status; this.name = 'AuthApiError'; } }
async function request<T>(path: string, init: RequestInit): Promise<T> {
  let response: Response;
  try { response = await fetch(`/api/v1/auth/${path}`, { ...init, headers: { 'Content-Type': 'application/json', ...init.headers }, cache: 'no-store' }); }
  catch { throw new AuthApiError('Unable to connect to the Gize Tech API.', 0); }
  if (!response.ok) {
    const messages: Record<number, string> = { 400: 'Please check your information.', 401: 'Invalid credentials or expired session.', 403: 'Access denied.', 409: 'Email or username is already registered.', 429: 'Too many attempts. Please try again later.' };
    throw new AuthApiError(messages[response.status] ?? 'The request could not be completed.', response.status);
  }
  return response.json() as Promise<T>;
}
export function login(identifier: string, password: string) { return request<AuthTokens>('login', { method: 'POST', body: JSON.stringify({ identifier, password }) }); }
export function register(data: RegisterInput) { return request<{ message: string; user: AuthUser }>('register', { method: 'POST', body: JSON.stringify(data) }); }
export function me(accessToken: string) { return request<AuthUser>('me', { method: 'GET', headers: { Authorization: `Bearer ${accessToken}` } }); }
export function refresh(refreshToken: string) { return request<Omit<AuthTokens, 'user'>>('refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) }); }
export function logout(refreshToken: string) { return request<{ message: string }>('logout', { method: 'POST', body: JSON.stringify({ refreshToken }) }); }
