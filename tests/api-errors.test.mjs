import test from 'node:test';
import assert from 'node:assert/strict';
import { AppApiError, normaliseApiError } from '../src/utils/apiError.js';
for (const status of [401, 403, 409, 422]) {
  test(`API errors preserve status ${status} and backend messages`, () => {
    const error = normaliseApiError({ response: { status, data: { error: { code: 'fixture_error', message: 'Server explanation' }, request_id: 'fixture' } } });
    assert.equal(error.status, status);
    assert.equal(error.message, 'Server explanation');
    assert.equal(error.requestId, 'fixture');
  });
}
test('FastAPI field-validation detail stays available', () => {
  const error = normaliseApiError({ response: { status: 422, data: { detail: [{ msg: 'Required field', loc: ['body', 'username'] }] } } });
  assert.equal(error.code, 'validation_error');
  assert.equal(error.message, 'Required field');
});
test('network errors have a useful retry message', () => {
  const error = normaliseApiError({ code: 'ERR_NETWORK' });
  assert.equal(error.code, 'network_error');
  assert.match(error.message, /internet connection/);
});
test('already normalized errors keep their metadata', () => {
  const error = new AppApiError('Denied', { status: 403 });
  assert.equal(normaliseApiError(error), error);
});
