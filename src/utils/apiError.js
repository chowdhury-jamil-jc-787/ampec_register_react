export class AppApiError extends Error {
  constructor(message, { status = 0, code = 'request_failed', details = null, requestId = null } = {}) {
    super(message || 'Request failed.');
    this.name = 'AppApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

export function normaliseApiError(error, fallback = 'Something went wrong. Please try again.') {
  if (error instanceof AppApiError) return error;

  const response = error?.response;
  const payload = response?.data;
  const backendError = payload?.error;

  if (backendError) {
    return new AppApiError(backendError.message || fallback, {
      status: response?.status || 0,
      code: backendError.code || 'request_failed',
      details: backendError.details ?? null,
      requestId: payload?.request_id ?? null,
    });
  }

  if (Array.isArray(payload?.detail)) {
    const message = payload.detail
      .map((item) => item?.msg)
      .filter(Boolean)
      .join(' • ');
    return new AppApiError(message || fallback, {
      status: response?.status || 422,
      code: 'validation_error',
      details: payload.detail,
    });
  }

  if (typeof payload?.detail === 'string') {
    return new AppApiError(payload.detail, {
      status: response?.status || 0,
      code: 'request_failed',
    });
  }

  if (error?.code === 'ERR_NETWORK') {
    return new AppApiError('Unable to reach the AMPEC server. Check your internet connection.', {
      code: 'network_error',
    });
  }

  return new AppApiError(error?.message || fallback, {
    status: response?.status || 0,
    code: 'request_failed',
  });
}
