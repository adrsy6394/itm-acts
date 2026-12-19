import { apiRequest } from './api';

export const studentService = {
  list: (params = {}) => {
    const qs = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined)
    ).toString();
    return apiRequest(`/students${qs ? `?${qs}` : ''}`);
  },

  getDetail: (id) => apiRequest(`/students/${id}`),

  update: (id, payload) =>
    apiRequest(`/students/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
