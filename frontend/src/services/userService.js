import api from './api';

export async function getMe() {
  const { data } = await api.get('/api/users/me');
  return data;
}

export async function updateMe(payload) {
  const { data } = await api.patch('/api/users/me', payload);
  return data;
}
