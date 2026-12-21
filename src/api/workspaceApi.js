import { apiClient } from './apiClient';

export async function collectPages(fetchPage, key = 'next_cursor') {
  const items = [],
    seen = new Set();
  let cursor;
  do {
    const page = await fetchPage(cursor);
    items.push(...page.items);
    cursor = page.has_more && page[key];
    if (page.has_more && (!cursor || seen.has(cursor)))
      throw new Error('Incomplete response. Please reload.');
    seen.add(cursor);
  } while (cursor);
  return items;
}

const list = (type, params) =>
  collectPages(
    async (cursor) =>
      (await apiClient.get('/admin/teams/' + type, { params: { ...params, cursor, limit: 100 } })).data,
  );

export const teams = {
  operators: () => list('operators'),
  supervisors: () => list('supervisors'),
  memberships: (supervisor_id) => list('memberships', { supervisor_id }),
  set: (supervisor, operator, active) =>
    apiClient[active ? 'put' : 'delete']('/admin/teams/memberships/' + supervisor + '/' + operator),
};

export const personal = {
  async week(week_start, userId) {
    const { data } = await apiClient.get('/shift-roster/me', { params: { week_start } });
    const mine = data.operators.find((item) => item.user_id === userId);
    if (!mine || mine.days.length !== 7) throw new Error('Your roster is unavailable.');
    return mine.days;
  },
  async inbox(unread_only = false, cursor, limit = 20) {
    return (await apiClient.get('/notifications', { params: { unread_only, cursor, limit } })).data;
  },
  async read(id) {
    await apiClient.put('/notifications/' + id + '/read');
    window.dispatchEvent(new Event('ampec:inbox'));
  },
};
