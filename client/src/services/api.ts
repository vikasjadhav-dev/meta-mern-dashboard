import axios from 'axios';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

// Normalise Meta API errors into plain Error objects with .code
apiClient.interceptors.response.use(
  (r) => r,
  (err) => {
    const meta = err.response?.data?.error;
    if (meta) {
      const e = new Error(meta.message ?? 'Meta API Error') as Error & { code?: number };
      e.code = meta.code;
      return Promise.reject(e);
    }
    return Promise.reject(err);
  },
);

// ── Typed API helpers ─────────────────────────────────────────────────────────
export const authApi = {
  getLoginUrl:   ()                            => apiClient.get<{ authUrl: string }>('/auth/facebook/url'),
  exchangeToken: (token: string, uid: string)  => apiClient.post('/auth/facebook/token', { access_token: token, user_id: uid }),
  logout:        (uid: string)                 => apiClient.post('/auth/facebook/logout', { user_id: uid }),
};

export const pagesApi = {
  list:       ()                               => apiClient.get('/pages'),
  getFeed:    (pageId: string)                 => apiClient.get(`/pages/${pageId}/feed`),
  createPost: (pageId: string, msg: string)    => apiClient.post(`/pages/${pageId}/posts`, { message: msg }),
};

export const marketingApi = {
  getCampaigns:  (acct?: string)               => apiClient.get('/marketing/campaigns',   { params: { ad_account_id: acct } }),
  getMockReport: ()                            => apiClient.get('/marketing/mock-report'),
};

export const instagramApi = {
  getFromPage: (pageId: string)                => apiClient.get(`/instagram/from-page/${pageId}`),
};

export const webhookApi = {
  getEvents:   ()                              => apiClient.get('/webhooks/events'),
  clearEvents: ()                              => apiClient.delete('/webhooks/events'),
};

export const tokenApi = {
  debug:    (token: string)                    => apiClient.post('/tokens/debug',    { token }),
  exchange: (st: string, uid: string)          => apiClient.post('/tokens/exchange', { short_token: st, user_id: uid }),
};

export const debugApi = {
  getConfig:      ()                           => apiClient.get('/debug/config'),
  getPermissions: ()                           => apiClient.get('/debug/permissions'),
};
