/** Only an authentication rejection invalidates tokens; network/5xx failures do not. */
export function isSessionRejected(error) {
  const status = Number(error?.response?.status ?? error?.status ?? 0);
  return status === 401;
}
export function recoveryMessage(error) {
  return error?.message || 'Your saved session could not be checked. Retry when the connection is available.';
}
