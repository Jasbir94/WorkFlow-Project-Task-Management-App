import api from './axios';

export const getAllUsers = () => api.get('/users');
export const getUser = (id) => api.get(`/users/${id}`);
export const updateMe = (data) => api.put('/users/me', data);
export const updateUserRole = (id, role) => api.put(`/users/${id}/role`, { role });
export const deactivateUser = (id) => api.delete(`/users/${id}`);
