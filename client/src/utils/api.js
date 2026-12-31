const API_BASE = '/api';

export const getToken = () => localStorage.getItem('examverse_token');
export const setToken = (token) => localStorage.setItem('examverse_token', token);
export const saveToken = setToken;
export const removeToken = () => localStorage.removeItem('examverse_token');

export const getUser = () => {
  const user = localStorage.getItem('examverse_user');
  return user ? JSON.parse(user) : null;
};

export const setUser = (user) => localStorage.setItem('examverse_user', JSON.stringify(user));
export const saveUser = setUser;
export const removeUser = () => localStorage.removeItem('examverse_user');

export const fetchApi = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const rawText = await response.text();
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = { error: `Server returned HTTP ${response.status} (${response.statusText}).` };
  }

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}.`);
  }

  return data;
};
