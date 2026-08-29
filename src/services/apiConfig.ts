/**
 * Production API Configuration
 * Supports dynamic API URLs for Vercel, Netlify, Render, Cloud Run, and custom domains.
 */

const getApiBaseUrl = (): string => {
  // Check client-side Vite environment variables
  if (typeof import.meta !== 'undefined') {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string> })?.env;
    if (metaEnv?.VITE_API_URL) {
      return metaEnv.VITE_API_URL.replace(/\/$/, '');
    }
  }
  // Default to relative path for full-stack deployments (seamless proxy on custom domains)
  return '';
};

export const API_BASE_URL = getApiBaseUrl();

export const getApiUrl = (endpoint: string): string => {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${cleanEndpoint}`;
};

export default getApiUrl;
