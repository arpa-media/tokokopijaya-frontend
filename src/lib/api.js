import axios from "axios";
import { makeRequestId } from "./requestId";
import { normalizeApiError } from "./error";

let _authStore = null;
let _uiStore = null;
let _outletScopeStore = null;

/**
 * Call once from main.js AFTER pinia created:
 * setApiStores(useAuthStore(), useUiStore(), useOutletScopeStore())
 */
export function setApiStores(authStore, uiStore, outletScopeStore = null) {
  _authStore = authStore;
  _uiStore = uiStore;
  _outletScopeStore = outletScopeStore;
}

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api/v1";

export const api = axios.create({
  baseURL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const auth = _authStore;
  const outletScope = _outletScopeStore;
  const rid = makeRequestId();

  config.headers = config.headers || {};
  config.headers["X-Request-Id"] = rid;

  if (auth?.token) {
    config.headers["Authorization"] = `Bearer ${auth.token}`;
  }

  // Multi-outlet scoping:
  // - Cashier/manager: ALWAYS send user's outlet_id (POS endpoints require a concrete outlet id)
  // - Admin: may choose ALL or ONE via outlet scope selector
  if (auth?.user?.outlet_id) {
    config.headers["X-Outlet-Id"] = String(auth.user.outlet_id);
  } else if (outletScope?.headerValue) {
    config.headers["X-Outlet-Id"] = outletScope.headerValue;
  }

  config.metadata = { requestId: rid, startedAt: Date.now() };
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    console.error('[API ERROR RAW]', {
      url: error?.config?.url,
      method: error?.config?.method,
      params: error?.config?.params,
      data: error?.config?.data,
      status: error?.response?.status,
      response: error?.response?.data,
    })
    const e = normalizeApiError(error);
    const auth = _authStore;
    const ui = _uiStore;

    const rid = e.requestId || error?.config?.metadata?.requestId || null;
    const hint = rid ? `Request ID: ${rid}` : "";

    // UX: show toast for common API issues
    if (ui) {
      if (e.status === 429) ui.showToast("warning", "Too many requests", hint);
      else if (e.status === 403) ui.showToast("error", "Forbidden", hint);
      else if (e.status >= 500) ui.showToast("error", "Server error", hint);
      else if (e.status === 0) ui.showToast("error", "Network error", "Check connection / API URL");
    }

    // Auto-handle 401: clear token + redirect to login with ?next
    if (e.status === 401 && auth) {
      const next = window.location.pathname + window.location.search + window.location.hash;
      await auth.forceLogout(next);
    }

    // Keep throwing for page-level handling
    return Promise.reject(error);
  }
);

export function extractApiError(err) {
  return normalizeApiError(err);
}

export function toQueryParams(obj) {
  const params = new URLSearchParams();
  Object.entries(obj || {}).forEach(([k, v]) => {
    if (v === null || v === undefined || v === "") return;
    params.set(k, String(v));
  });
  return params;
}
