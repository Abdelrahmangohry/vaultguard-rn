import { APP_CONFIG } from '../utils/Constants';

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  authToken?: string | null;
}

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
}

/**
 * Clean, zero-dependency HTTP client abstraction with abort timeout,
 * bearer token injection, and strict JSON error handling.
 */
export async function apiRequest<T>(
  endpoint: string,
  options: ApiRequestOptions = {},
): Promise<ApiResponse<T>> {
  const {
    method = 'GET',
    body,
    headers = {},
    timeoutMs = APP_CONFIG.API_TIMEOUT_MS,
    authToken,
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const requestHeaders: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Client-App': APP_CONFIG.APP_NAME,
      'X-Client-Version': APP_CONFIG.APP_VERSION,
      ...headers,
    };

    if (authToken) {
      requestHeaders.Authorization = `Bearer ${authToken}`;
    }

    const url = endpoint.startsWith('http')
      ? endpoint
      : `${APP_CONFIG.API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const text = await response.text();
    const parsed = text ? (JSON.parse(text) as T) : null;

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        data: null,
        error: `HTTP_${response.status}`,
      };
    }

    return {
      ok: true,
      status: response.status,
      data: parsed,
    };
  } catch (error) {
    const message =
      error instanceof Error && error.name === 'AbortError'
        ? 'REQUEST_TIMEOUT'
        : error instanceof Error
          ? error.message
          : 'NETWORK_ERROR';

    return {
      ok: false,
      status: 0,
      data: null,
      error: message,
    };
  } finally {
    clearTimeout(timer);
  }
}
