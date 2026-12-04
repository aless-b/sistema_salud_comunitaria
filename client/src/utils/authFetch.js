/**
 * Adjunta automáticamente el token JWT (Authorization: Bearer) a todas las
 * peticiones fetch hacia la API del mismo origen, excepto login y registro.
 */
export function installAuthFetch() {
  if (window.__authFetchInstalled) return;
  window.__authFetchInstalled = true;

  const originalFetch = window.fetch.bind(window);
  const publicPaths = ['/auth/login', '/auth/register'];

  window.fetch = (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    const isRelative = url.startsWith('/') && !url.startsWith('//');
    const isPublic = publicPaths.some((p) => url.startsWith(p) || url.startsWith('/api' + p));
    const token = localStorage.getItem('censo_token');

    if (isRelative && !isPublic && token) {
      const headers = new Headers(init.headers || (typeof input !== 'string' ? input.headers : undefined));
      if (!headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      return originalFetch(input, { ...init, headers });
    }
    return originalFetch(input, init);
  };
}
