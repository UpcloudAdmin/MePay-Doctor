import axios from 'axios';
import { AppStorage } from '../../utils/mmkvStorage';

export const BASE_URL = 'https://stage-api.mepay.co.in/v1';

/**
 * Base axios instance — all requests go through this.
 */
const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30_000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

import { store as SHOPstore } from '../../app/store';
import { showLoader, hideLoader } from '../../features/home/homeSlice';

// Attach auth token and show global loader automatically on every request
apiClient.interceptors.request.use(async config => {
  SHOPstore.dispatch(showLoader({ message: 'Loading...' }));
  let token = await AppStorage.getToken();
  if (!token) {
    const info = await AppStorage.getInfo();
    token = info?.token || info?.accessToken;
  }
  if (token) {
    const cleanToken = String(token).replace(/^Bearer\s+/i, '').trim();
    config.headers.Authorization = `Bearer ${cleanToken}`;
  }
  return config;
}, error => {
  SHOPstore.dispatch(hideLoader());
  return Promise.reject(error);
});

import { logoutUser } from '../../utils/logoutHelper';

apiClient.interceptors.response.use(
  response => {
    SHOPstore.dispatch(hideLoader());
    return response;
  },
  error => {
    SHOPstore.dispatch(hideLoader());
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    if (status === 401 && !url.includes('/auth/')) {
      logoutUser();
    }
    return Promise.reject(error);
  }
);

// ---------- Convenience wrappers ----------

export const getRequest = (path: string) =>
  apiClient.get(path).then(r => r.data);

export const postRequest = (path: string, data: unknown) =>
  apiClient.post(path, data).then(r => r.data);

export const putRequest = (path: string, data: unknown) =>
  apiClient.put(path, data).then(r => r.data);

export const postMultipart = (path: string, formData: FormData) =>
  apiClient
    .post(path, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then(r => r.data);

export default apiClient;
