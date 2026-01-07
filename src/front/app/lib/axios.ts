import axios, { AxiosError } from 'axios';
import { MOCK_CATEGORIAS, makeMockOrcamento } from '@/app/lib/api/mocks';
import { deleteCookie, getCookie } from 'cookies-next';

export const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_BASE_URL ||
    'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  try {
    const token = getCookie('token');
    if (token && typeof token === 'string' && token.includes('.')) {
      config.headers = config.headers || {};
      if (!('Authorization' in (config.headers as any))) {
        (config.headers as any).Authorization = `Bearer ${token}`;
      }
    } else if (token === undefined) {
      // nenhum cookie de token — não faz nada
    } else if (token === '' || token === null) {
      // evita enviar Authorization inválido
      if (config.headers && 'Authorization' in config.headers) {
        delete (config.headers as any).Authorization;
      }
    }
  } catch {
    // ignora leitura de cookie em ambientes sem window
  }
  return config;
});

export function formatError(
  error: AxiosError<any>,
  defaultMessage?: string,
) {
  return (error.response?.data?.message ||
    (error.cause && typeof error.cause === 'object' && 'message' in error.cause ? error.cause.message : undefined) ||
    error.message ||
    defaultMessage) as string;
}

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  },
);

export default api;

export const customInstance = <T>(config: any, options?: any): Promise<T> => {
  const source = axios.CancelToken.source();
  const USE_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === 'true';

  const isGetCategorias =
    config?.url === '/api/financeiro/categorias' && (config?.method?.toUpperCase?.() ?? 'GET') === 'GET';
  const isGetOrcamento =
    typeof config?.url === 'string' && config.url.startsWith('/api/financeiro/orcamentos/') &&
    (config?.method?.toUpperCase?.() ?? 'GET') === 'GET';
  const isPostOrcamento =
    config?.url === '/api/financeiro/orcamentos' && (config?.method?.toUpperCase?.() ?? 'GET') === 'POST';

  if (USE_MOCKS && isGetCategorias) {
    return Promise.resolve(MOCK_CATEGORIAS as unknown as T);
  }
  if (USE_MOCKS && isGetOrcamento) {
    const obraId = Number(String(config.url).split('/').pop());
    return Promise.resolve(makeMockOrcamento(obraId) as unknown as T);
  }
  if (USE_MOCKS && isPostOrcamento) {
    const obraId = Number(config?.data?.obraId ?? 0);
    return Promise.resolve(makeMockOrcamento(obraId) as unknown as T);
  }

  const promise = api({
    ...config,
    cancelToken: source.token,
  })
    .then(({ data }) => {
      if (isGetCategorias && Array.isArray(data) && data.length === 0) {
        return MOCK_CATEGORIAS as unknown as T;
      }
      return data;
    })
    .catch((err) => {
      if (USE_MOCKS) {
        if (isGetCategorias) {
          return MOCK_CATEGORIAS as unknown as T;
        }
        if (isGetOrcamento || isPostOrcamento) {
          const obraId = isPostOrcamento
            ? Number(config?.data?.obraId ?? 0)
            : Number(String(config.url).split('/').pop());
          return makeMockOrcamento(obraId) as unknown as T;
        }
      }
      throw err;
    });

  // @ts-ignore
  promise.cancel = () => {
    source.cancel('Query was cancelled');
  };

  return promise;
};
