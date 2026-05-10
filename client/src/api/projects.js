import api from './axios';

export const getProjects = () => api.get('/projects');
export const getProject = (id) => api.get(`/projects/${id}`);
export const createProject = (data) => api.post('/projects', data);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);
export const getProjectTasks = (id, params) => api.get(`/projects/${id}/tasks`, { params });
export const createTask = (projectId, data) => api.post(`/projects/${projectId}/tasks`, data);
