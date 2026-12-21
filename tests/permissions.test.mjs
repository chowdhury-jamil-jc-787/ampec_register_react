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
const {
  normaliseUser,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  homePathForUser,
  firstAllowedAdminPath,
} = permissions;

const admin = { role: 'admin', permissions: [] };
const employee = { role: 'employee', access_page: 'employee', permissions: [] };
const operator = {
  role: 'operator',
  access_page: 'admin',
  permissions: ['attendance.view', 'guests.view'],
};

test('anonymous accounts are denied administrative permissions', () => {
  assert.equal(hasPermission(null, 'dashboard.view'), false);
  assert.equal(homePathForUser(null), '/login');
});
test('actual admin role has permanent permission access', () => {
  for (const code of ['dashboard.view', 'users.edit', 'permissions.manage'])
    assert.equal(hasPermission(admin, code), true);
});
test('operator role alone grants nothing', () => {
  assert.equal(hasPermission({ role: 'operator', permissions: [] }, 'attendance.view'), false);
});
test('access_page and job position cannot authorize admin operations', () => {
  const account = { ...employee, access_page: 'admin', position: 'Admin' };
  assert.equal(hasPermission(account, 'permissions.manage'), false);
  assert.equal(homePathForUser(account), '/employee/profile');
});
test('explicit employee administrative permissions are supported', () => {
  assert.equal(hasPermission({ ...employee, permissions: ['guests.view'] }, 'guests.view'), true);
});
test('permission lists normalize malformed and duplicate values', () => {
  assert.deepEqual(
    normaliseUser({ role: 'operator', permissions: ['guests.view', 'guests.view', null, 1] }).permissions,
    ['guests.view'],
  );
  assert.deepEqual(normaliseUser({ role: 'employee' }).permissions, []);
  assert.equal(normaliseUser(null), null);
});
test('view permission does not imply an edit permission', () => {
  assert.equal(hasPermission(operator, 'guests.view'), true);
  assert.equal(hasPermission(operator, 'guests.edit'), false);
});
test('any and all permission checks retain their expected semantics', () => {
  assert.equal(hasAnyPermission(operator, ['users.view', 'guests.view']), true);
  assert.equal(
    hasAllPermissions({ ...operator, permissions: ['guests.view', 'users.view'] }, [
      'guests.view',
      'users.view',
    ]),
    true,
  );
  assert.equal(hasAllPermissions(operator, ['guests.edit', 'guests.view']), false);
});
test('grants open optional pages without replacing the operator dashboard', () => {
  assert.equal(firstAllowedAdminPath(operator), '/admin/guests');
  assert.equal(homePathForUser(operator), '/operator');
  assert.equal(homePathForUser({ ...operator, access_page: 'employee' }), '/operator');
});
test('supervisors land in their dashboard or personal profile', () => {
  assert.equal(homePathForUser(employee), '/employee/profile');
  assert.equal(homePathForUser({ ...employee, permissions: ['dashboard.view'] }), '/admin/dashboard');
});
test('only active operators can clock, independent of access page or email', async () => {
  const { canSelfClock } = await import('../src/utils/userAccess.js');
  for (const role of ['admin', 'employee', 'operator']) {
    for (const access_page of ['admin', 'employee']) {
      assert.equal(canSelfClock({ role, access_page, email: 'example@example.com' }), role === 'operator');
    }
  }
  assert.equal(canSelfClock({ ...operator, is_active: false }), false);
});
test('no legacy clock-out or administrative schedule writes', () => {
  for (const who of [admin, employee, operator])
    assert.equal(hasPermission(who, 'attendance.clock_out'), false);
  for (const code of [
    'shifts.manage',
    'shift_assignments.manage',
    'shift_overrides.manage',
    'attendance.manage',
  ]) {
    assert.equal(hasPermission(admin, code), false);
    assert.equal(hasPermission({ ...operator, permissions: [code] }, code), false);
    assert.equal(hasPermission({ ...employee, permissions: [code] }, code), true);
  }
});
test('permission and team administration are admin-only', () => {
  for (const code of ['teams.manage', 'permissions.view', 'permissions.manage']) {
    for (const who of [employee, operator])
      assert.equal(hasPermission({ ...who, permissions: [code] }, code), false);
    assert.equal(hasPermission(admin, code), true);
  }
});
test('operator cannot monitor attendance or approve leave even with stale grants', () => {
  for (const code of [
    'leave.view',
    'leave.approve',
    'leave.reject',
    'attendance.view',
    'shift_roster.view',
    'teams.view',
  ]) {
    assert.equal(hasPermission({ ...operator, permissions: [code] }, code), false);
  }
});
test('supervisor directory requires team scope and admins retain their account tools', () => {
  assert.equal(hasPermission({ ...employee, permissions: ['users.view'] }, 'users.view'), false);
  assert.equal(
    hasPermission({ ...employee, permissions: ['users.view', 'teams.view'] }, 'users.view'),
    true,
  );
  assert.equal(hasPermission(admin, 'users.create'), true);
});
