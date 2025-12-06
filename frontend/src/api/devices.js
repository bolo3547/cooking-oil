import apiClient from './apiClient';

export async function fetchDevices() {
  const res = await apiClient.get('/devices');
  return res.data;
}
