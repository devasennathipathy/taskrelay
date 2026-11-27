import axios from 'axios';

// The ONLY place that talks to the backend. Components import these helpers.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('tr_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn server errors into a readable Error message.
api.interceptors.response.use(
  (r) => r.data,
  (err) => Promise.reject(new Error(err.response?.data?.message || err.message))
);

export const authApi = {
  register: (d) => api.post('/auth/register', d),
  login: (d) => api.post('/auth/login', d),
  studentLogin: (d) => api.post('/auth/student-login', d),
  studentSwitch: (pin) => api.post('/auth/student-switch', { pin }),
  students: () => api.get('/auth/students'),
};

export const taskApi = {
  list: () => api.get('/tasks'),
  create: (parentId, tasks) => api.post('/tasks', { parentId, tasks }),
  overview: () => api.get('/tasks/overview'),
  stats: () => api.get('/tasks/stats'),
  release: (taskIds) => api.post('/tasks/release', { taskIds }),
  split: (id, titles) => api.post(`/tasks/${id}/split`, { titles }),
  start: (id) => api.post(`/tasks/${id}/start`),
  pause: (id) => api.post(`/tasks/${id}/pause`),
  complete: (id) => api.post(`/tasks/${id}/complete`),
  reopen: (id) => api.post(`/tasks/${id}/reopen`),
  update: (id, data) => api.patch(`/tasks/${id}`, data),
  remove: (id) => api.delete(`/tasks/${id}`),
};

export const chatApi = {
  list: () => api.get('/chat'),
  send: (message, simulateFailure) => api.post('/chat', { message, simulateFailure }),
};

export default api;
