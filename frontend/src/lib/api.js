// Base URL for API calls
// In development, Vite proxy handles '/api' routes, so API_URL is empty
// In production, this should point to the deployed backend (e.g., https://your-backend.onrender.com)
export const API_URL = import.meta.env.VITE_API_URL || '';

/**
 * Helper to build full API endpoint URLs.
 * Usage: apiUrl('/api/auth/login') => 'https://your-backend.onrender.com/api/auth/login' (prod)
 *        apiUrl('/api/auth/login') => '/api/auth/login' (dev, handled by Vite proxy)
 */
export function apiUrl(path) {
  return `${API_URL}${path}`;
}
