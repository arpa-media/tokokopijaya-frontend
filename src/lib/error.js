export function normalizeApiError(err) {
  // Axios-like error normalization
  const res = err?.response;
  const data = res?.data;

  // Support multiple backend shapes:
  // 1) { success:false, error:{ code, message, details? } }
  // 2) { success:false, message, error_code, errors, data? }
  const code =
    data?.error?.code ||
    data?.error_code ||
    (res?.status ? `HTTP_${res.status}` : "NETWORK_ERROR");

  const message =
    data?.error?.message ||
    data?.message ||
    err?.message ||
    "Request failed";

  const status = res?.status || 0;
  const details = data?.error?.details || data?.errors || null;

  const requestId =
    res?.headers?.["x-request-id"] ||
    res?.headers?.["X-Request-Id"] ||
    data?.request_id ||
    null;

  return { status, code, message, details, requestId, data: data?.data ?? null };
}
