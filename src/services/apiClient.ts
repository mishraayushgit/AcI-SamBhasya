/**
 * ACI-SAMBHASYA Centralized API Client
 * Primary Source of Truth: SYSTEM_ARCHITECTURE_SPECIFICATION.md
 * Integrates with FastAPI backend running at NEXT_PUBLIC_API_URL or VITE_API_URL
 */

import {
  ProcessEncounterRequest,
  ProcessEncounterResponse,
  ValidateEncounterRequest,
  ValidateEncounterResponse,
  ExportFormat,
} from '../types/clinical';

export function getBaseApiUrl(): string {
  // Support Next.js process.env or Vite import.meta.env
  let envUrl: string | undefined;

  try {
    if (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_URL) {
      envUrl = process.env.NEXT_PUBLIC_API_URL;
    }
  } catch {
    // Process is not available in some browser bundles
  }

  if (!envUrl && typeof import.meta !== 'undefined' && (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_API_URL) {
    envUrl = (import.meta as unknown as { env: Record<string, string> }).env.VITE_API_URL;
  }

  return (envUrl || 'http://localhost:8000').replace(/\/+$/, '');
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    public data?: unknown,
    message?: string
  ) {
    super(message || `API Error: ${status} ${statusText}`);
    this.name = 'ApiError';
  }
}

interface RequestOptions extends RequestInit {
  token?: string;
  timeoutMs?: number;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const baseUrl = getBaseApiUrl();
  const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (options.token) {
    headers['Authorization'] = `Bearer ${options.token}`;
  }

  const controller = new AbortController();
  const timeoutId = options.timeoutMs
    ? setTimeout(() => controller.abort(), options.timeoutMs)
    : null;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: options.signal || controller.signal,
    });

    if (timeoutId) clearTimeout(timeoutId);

    if (!response.ok) {
      let errorData: unknown;
      try {
        errorData = await response.json();
      } catch {
        errorData = await response.text();
      }
      throw new ApiError(response.status, response.statusText, errorData);
    }

    // Handle binary responses for downloads
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/pdf') || contentType.includes('application/vnd.openxmlformats') || contentType.includes('application/octet-stream')) {
      return (await response.blob()) as unknown as T;
    }

    return (await response.json()) as T;
  } catch (err: unknown) {
    if (timeoutId) clearTimeout(timeoutId);
    if (err instanceof ApiError) throw err;
    const message = err instanceof Error ? err.message : 'Network request failed';
    throw new ApiError(0, 'NetworkFailure', null, message);
  }
}

// ============================================================================
// TYPED ENDPOINT METHODS
// ============================================================================

export const apiClient = {
  get: <T>(endpoint: string, options?: RequestOptions) =>
    apiRequest<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body?: unknown, options?: RequestOptions) =>
    apiRequest<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    }),

  /**
   * Health check method for backend server status
   * GET /api/health
   */
  checkBackendHealth: async (token?: string) => {
    return apiRequest<{
      status: string;
      service: string;
      timestamp: string;
      deepgram_configured: boolean;
      gemini_configured: boolean;
      asr_model: string;
      llm_model: string;
    }>('/api/health', {
      method: 'GET',
      token,
      timeoutMs: 5000,
    });
  },

  /**
   * M1-M12 Clinical Processing Pipeline trigger
   * POST /api/samvad/process
   */
  processEncounter: (payload: ProcessEncounterRequest, token?: string) =>
    apiRequest<ProcessEncounterResponse>('/api/samvad/process', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
      timeoutMs: 60000,
    }),

  /**
   * Real-time Pipeline Execution Status query
   * GET /api/samvad/pipeline/{encounter_id}
   */
  getPipelineStatus: async (encounterId: string, token?: string) => {
    return apiRequest<any>(`/api/samvad/pipeline/${encodeURIComponent(encounterId)}`, {
      method: 'GET',
      token,
      timeoutMs: 15000,
    });
  },

  /**
   * M11 Clinician Validation Gate submission
   * POST /api/samvad/validate
   */
  validateEncounter: (payload: ValidateEncounterRequest, token?: string) =>
    apiRequest<ValidateEncounterResponse>('/api/samvad/validate', {
      method: 'POST',
      body: JSON.stringify(payload),
      token,
      timeoutMs: 30000,
    }),

  /**
   * Document and FHIR Bundle Exports
   * GET /api/export/{encounter_id}/{pdf|docx|fhir}
   */
  getExportUrl: (encounterId: string, format: ExportFormat): string => {
    return `${getBaseApiUrl()}/api/export/${encodeURIComponent(encounterId)}/${format}`;
  },

  downloadExport: async (encounterId: string, format: ExportFormat, token?: string): Promise<Blob> => {
    return apiRequest<Blob>(`/api/export/${encodeURIComponent(encounterId)}/${format}`, {
      method: 'GET',
      token,
    });
  },

  /**
   * Auth & Clinician Session API Endpoints
   */
  authLogin: async (email: string, password?: string) => {
    return apiRequest<{
      status: string;
      token: string;
      user: any;
      authenticated_at: string;
    }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
      timeoutMs: 10000,
    });
  },

  authRegister: async (payload: {
    fullName: string;
    email: string;
    role?: string;
    specialization?: string;
    organization?: string;
    password?: string;
    gender?: string;
  }) => {
    return apiRequest<{
      status: string;
      token: string;
      user: any;
      registered_at: string;
    }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
      timeoutMs: 10000,
    });
  },

  authVerifyToken: async (token: string) => {
    return apiRequest<{
      status: string;
      user: any;
      verified_at: string;
    }>('/api/auth/verify-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
      token,
      timeoutMs: 10000,
    });
  },

  authMe: async (token?: string) => {
    return apiRequest<{
      status: string;
      user: any;
      verified_at: string;
    }>('/api/auth/me', {
      method: 'GET',
      token,
      timeoutMs: 10000,
    });
  },
};

