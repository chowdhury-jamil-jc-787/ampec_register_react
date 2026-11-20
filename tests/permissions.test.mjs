import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Load the unchanged Vite-style, extensionless utility imports without a
// bundler dependency. This helper only handles this acyclic local utility tree.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = new Map();
async function moduleURL(file) {
  if (cache.has(file)) return cache.get(file);
  let source = await readFile(file, 'utf8');
  const imports = [...source.matchAll(/from\s+(['"])(\.[^'"]+)\1/g)];
  for (const match of imports) {
    let target = path.resolve(path.dirname(file), match[2]);
    if (!path.extname(target)) target += '.js';
    source = source.replace(match[0], `from '${await moduleURL(target)}'`);
  }
  const url = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
  cache.set(file, url);
  return url;
}
const permissions = await import(await moduleURL(path.join(root, 'src/utils/permissions.js')));
const { normaliseUser, hasPermission, hasAnyPermission, hasAllPermissions, homePathForUser, firstAllowedAdminPath } = permissions;

const admin = { role: 'admin', permissions: [] };
const employee = { role: 'employee', access_page: 'employee', permissions: [] };
const operator = { role: 'operator', access_page: 'admin', permissions: ['attendance.view', 'guests.view'] };

test('anonymous accounts are denied administrative permissions', () => {
  assert.equal(hasPermission(null, 'dashboard.view'), false);
  assert.equal(homePathForUser(null), '/login');
});
test('actual admin role has permanent permission access', () => {
  for (const code of ['dashboard.view', 'users.edit', 'permissions.manage']) assert.equal(hasPermission(admin, code), true);
});
test('operator role alone grants nothing', () => {
  assert.equal(hasPermission({ role: 'operator', permissions: [] }, 'attendance.view'), false);
});
test('access_page and job position cannot authorize admin operations', () => {
  const account = { ...employee, access_page: 'admin', position: 'Admin' };
  assert.equal(hasPermission(account, 'permissions.manage'), false);
  assert.equal(homePathForUser(account), '/employee/attendance');
});
test('explicit employee administrative permissions are supported', () => {
  assert.equal(hasPermission({ ...employee, permissions: ['guests.view'] }, 'guests.view'), true);
});
test('permission lists normalize malformed and duplicate values', () => {
  assert.deepEqual(normaliseUser({ role: 'operator', permissions: ['guests.view', 'guests.view', null, 1] }).permissions, ['guests.view']);
  assert.deepEqual(normaliseUser({ role: 'employee' }).permissions, []);
  assert.equal(normaliseUser(null), null);
});
test('view permission does not imply an edit permission', () => {
  assert.equal(hasPermission(operator, 'guests.view'), true);
  assert.equal(hasPermission(operator, 'guests.edit'), false);
});
test('any and all permission checks retain their expected semantics', () => {
  assert.equal(hasAnyPermission(operator, ['users.view', 'attendance.view']), true);
  assert.equal(hasAllPermissions(operator, ['guests.view', 'attendance.view']), true);
  assert.equal(hasAllPermissions(operator, ['guests.edit', 'attendance.view']), false);
});
test('landing route is the first actually authorized admin route', () => {
  assert.equal(firstAllowedAdminPath(operator), '/admin/attendance');
  assert.equal(homePathForUser(operator), '/admin/attendance');
});
test('self-service remains independent of administrative permissions', () => {
  assert.equal(homePathForUser(employee), '/employee/attendance');
  assert.equal(homePathForUser({ ...operator, access_page: 'employee' }), '/employee/attendance');
});
test('self-clock exemptions remain unchanged', () => {
  assert.equal(homePathForUser({ ...employee, email: 'frahman@ampec.com.au' }), '/employee/history');
});
test('unprivileged operator keeps the restricted operator landing screen', () => {
  assert.equal(homePathForUser({ role: 'operator', permissions: [] }), '/operator');
});
