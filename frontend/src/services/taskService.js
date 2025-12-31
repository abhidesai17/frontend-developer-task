import api from './api';

export async function listTasks(params) {
  const { data } = await api.get('/api/tasks', { params });
  return data;
}

export async function createTask(payload) {
  const { data } = await api.post('/api/tasks', payload);
  return data;
}

export async function updateTask(id, payload) {
  const { data } = await api.patch(`/api/tasks/${id}`, payload);
  return data;
}

export async function deleteTask(id) {
  const { data } = await api.delete(`/api/tasks/${id}`);
  return data;
}
