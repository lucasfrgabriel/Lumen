import { getCookie, deleteCookie } from 'cookies-next';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:8080';

interface ApiOptions extends RequestInit {
  params?: Record<string, string | number | boolean>;
}

export async function api(path: string, options: ApiOptions = {}) {
  const { params, ...fetchOptions } = options;
  
  let url = `${BASE_URL}${path}`;
  
  // adicionar parâmetros de query se existirem
  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        searchParams.append(key, String(value));
      }
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  // headers padrão
  let headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  };
  const initHeaders = fetchOptions.headers;
  if (initHeaders) {
    if (initHeaders instanceof Headers) {
      initHeaders.forEach((value, key) => {
        headers[key] = value;
      });
    } else if (Array.isArray(initHeaders)) {
      for (const [key, value] of initHeaders) {
        headers[String(key)] = String(value);
      }
    } else {
      headers = { ...headers, ...(initHeaders as Record<string, string>) };
    }
  }

  const token = getCookie('token');
  if (typeof token === 'string') {
    if (token.includes('.')) {
      headers.Authorization = `Bearer ${token}`;
    } else if (token.trim() === '' || token === 'undefined' || token === 'null') {
      try { deleteCookie('token'); } catch {}
    }
  }

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `Error ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
      }
      throw new Error(errorMessage);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/pdf')) {
      return response;
    }

    const text = await response.text();
    if (!text) return null;
    
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
}

export async function apiUpload(path: string, formData: FormData) {
  const token = getCookie('token');
  const headers: Record<string, string> = {};
  
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method: 'POST',
      headers,
      body: formData,
    });

    if (!response.ok) {
      let errorMessage = `Error ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorMessage;
      } catch {
      }
      throw new Error(errorMessage);
    }

    const text = await response.text();
    if (!text) return null;
    
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  } catch (error) {
    console.error('Upload Error:', error);
    throw error;
  }
}