import apiClient from './apiClient';

export async function fetchUsers() {
  const res = await apiClient.get('/users');
  return res.data;
}
