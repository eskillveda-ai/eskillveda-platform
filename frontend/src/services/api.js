// API base URLs for local dev & microservices gateway
export const RESUME_API_BASE = import.meta.env.VITE_RESUME_API_BASE || 'http://127.0.0.1:8000';
export const AUTH_API_BASE = import.meta.env.VITE_AUTH_API_BASE || 'http://127.0.0.1:5000';
export const GATEWAY_API_BASE = import.meta.env.VITE_GATEWAY_API_BASE || 'http://127.0.0.1:8000/api/v1';

// Student Microservice direct URL fallback
export const STUDENT_SERVICE_BASE = import.meta.env.VITE_STUDENT_SERVICE_BASE || 'http://127.0.0.1:8001/api/v1/student';

// Mentor Microservice direct URL fallback
export const MENTOR_SERVICE_BASE = import.meta.env.VITE_MENTOR_SERVICE_BASE || 'http://127.0.0.1:8002/api/v1/mentor';

/**
 * Standard REST API Fetch Wrapper with Auth Token & JSON handling
 */
export const restRequest = async (url, options = {}) => {
  const token = localStorage.getItem('token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  try {
    const response = await fetch(url, { ...options, headers });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }
    return await response.json();
  } catch (error) {
    console.warn(`[REST API Client] Request failed for ${url}:`, error.message);
    throw error;
  }
};