export function addDays(iso, count) {
  const d = new Date(iso + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + count);
  return d.toISOString().slice(0, 10);
}
export function weekFrom(iso, first = 1) {
  return addDays(iso, -((new Date(iso + 'T00:00:00Z').getUTCDay() - first + 7) % 7));
}
export async function applyOverrides(start, end, save, progress) {
  const valid = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && addDays(d, 0) === d;
  if (!valid(start) || !valid(end) || start > end) throw Error('Choose a valid date range.');
  const failed = [];
  let saved = 0;
  for (let date = start; ; date = addDays(date, 1)) {
    progress?.(date);
    try {
      await save(date);
      saved++;
    } catch (e) {
      failed.push({
        date,
        message: e.status === 409 ? 'Existing override or conflict. Review this day.' : e.message,
      });
      if (!e.status || [401, 403, 429].includes(e.status) || e.status >= 500) {
        if (date < end) failed.push({ date: addDays(date, 1) + ' – ' + end, message: 'Not attempted.' });
        break;
      }
    }
    if (date === end) break;
  }
  return { saved, failed };
}
