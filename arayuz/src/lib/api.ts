export const getApiUrl = (): string => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');
  }
  return 'http://127.0.0.1:8000';
};

export const getStackGameUrl = (username?: string): string => {
  const params = new URLSearchParams();
  const apiUrl = getApiUrl();
  if (apiUrl) {
    params.set('api', apiUrl);
  }
  const cleanName = (username || '').trim().slice(0, 20);
  if (cleanName) {
    params.set('player', cleanName);
  }
  const qs = params.toString();
  return qs
    ? `https://coderuur.github.io/kozmos-stack/?${qs}`
    : 'https://coderuur.github.io/kozmos-stack/';
};

export const getWebSocketUrl = (path: string): string => {
  const apiUrl = getApiUrl();
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (apiUrl.startsWith('https://')) {
    return `${apiUrl.replace('https://', 'wss://')}${cleanPath}`;
  }
  return `${apiUrl.replace('http://', 'ws://')}${cleanPath}`;
};

export const getAuthHeaders = (extra: Record<string, string> = {}): Record<string, string> => {
  const headers: Record<string, string> = { ...extra };
  if (typeof window !== 'undefined') {
    try {
      const token = (localStorage.getItem('kozmo_auth_token') || '').trim();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } catch {}
  }
  return headers;
};
