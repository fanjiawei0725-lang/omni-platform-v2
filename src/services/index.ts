import type { ApiResponse, FilterProperty } from '@/interface';
import { MOCK_FILTER_PROPERTIES } from '@/constant/mock';

// ── token 存储 ────────────────────────────────────────────────────────
const TOKEN_KEY = 'omni_token';

export const storageService = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  setToken: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clearToken: () => localStorage.removeItem(TOKEN_KEY),
};

// ── 统一请求封装（Mock 版本，直接返回 mock 数据） ──────────────────────
export async function apiRequest<T = unknown>(
  _url: string,
  _options?: RequestInit
): Promise<ApiResponse<T>> {
  // Mock 环境直接返回成功，实际数据由各 service 层注入
  return Promise.resolve({ code: 0, message: 'ok', data: null as unknown as T });
}

// NOTE: 直接返回 mock 数据，绕过 apiRequest。
// 对接真实 API 时替换为: return apiRequest('/api/filter-properties')
export const getFilterProperties = (): Promise<FilterProperty[]> =>
  Promise.resolve(MOCK_FILTER_PROPERTIES);
