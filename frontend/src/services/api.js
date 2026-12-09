/**
 * CloudFit Frontend API Client Service
 */

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  };

  try {
    const res = await fetch(url, config);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const errorMsg = data.message || `Request failed with status ${res.status}`;
      throw new Error(errorMsg);
    }

    return data;
  } catch (err) {
    console.error(`[API Error] ${options.method || 'GET'} ${url}:`, err);
    throw err;
  }
}

export const api = {
  // Health
  checkHealth: () => request('/health'),

  // Catalog
  getCatalog: () => request('/providers/catalog'),

  // Recommendations
  calculate: (payload) =>
    request('/recommendations/calculate', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getHistory: () => request('/recommendations/history'),

  getById: (id) => request(`/recommendations/${id}`),

  deleteHistory: (id) =>
    request(`/recommendations/${id}`, {
      method: 'DELETE'
    }),

  // AI Functionality
  parseRequirements: (prompt) =>
    request('/ai/parse-requirements', {
      method: 'POST',
      body: JSON.stringify({ prompt })
    }),

  getArchitectAdvice: (payload) =>
    request('/ai/advise', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  askAdvisor: (context, question) =>
    request('/ai/ask', {
      method: 'POST',
      body: JSON.stringify({ context, question })
    })
};

export default api;
