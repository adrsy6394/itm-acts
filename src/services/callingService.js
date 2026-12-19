import { apiRequest } from './api';

export const callingService = {
  getMyAssignments: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    ).toString();
    return apiRequest(`/assignments/my${qs ? `?${qs}` : ''}`);
  },

  getNextStudent: () => apiRequest('/calling/next'),

  submitResult: (payload) =>
    apiRequest('/calling/result', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getHistory: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    ).toString();
    return apiRequest(`/calling/history${qs ? `?${qs}` : ''}`);
  },

  getFollowUps: () => apiRequest('/calling/follow-ups'),

  getPerformance: () => apiRequest('/calling/performance'),
};
