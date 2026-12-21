const API_BASE_URL = 'https://sumi-ai-vnjn.onrender.com';

export const apiUrl = (path: string): string => {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${cleanPath}`;
};
