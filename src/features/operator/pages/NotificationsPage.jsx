import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { personal } from '../../../api/workspaceApi';
import { Button } from '../../../components/common/Button';
import { IconButton } from '../../../components/common/IconButton';
import { MotionCard } from '../../../components/animation/MotionCard';
import { formatSydneyDateTime } from '../../../utils/dateTime';
import { useToast } from '../../../hooks/useToast';

export function InboxBell() {
  const [count, setCount] = useState(0);
  const navigate = useNavigate();
  useEffect(() => {
    let epoch = 0;
    async function check() {
      const request = ++epoch;
      if (document.hidden) return;
      try {
        const data = await personal.inbox(true, null, 1);
        if (request === epoch) setCount(data.unread_count);
      } catch {
        /* Keep the last known count. The inbox reports errors. */
      }
    }
    check();
    const id = setInterval(check, 60000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('ampec:inbox', check);
    return () => {
      epoch++;
      clearInterval(id);
      window.removeEventListener('ampec:inbox', check);
      document.removeEventListener('visibilitychange', check);
    };
  }, []);
  return (
    <IconButton
      label={'Notifications, ' + count + ' unread'}
      onClick={() => navigate('/operator/notifications')}
    >
      <Bell size={18} />
      {count > 0 && <b className="ws-count">{count > 99 ? '99+' : count}</b>}
    </IconButton>
  );
}
export default function NotificationsPage({ compact = false }) {
  const [unread, setUnread] = useState(false);
  const [data, setData] = useState({ items: [] });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);
  const { showToast } = useToast();
  const navigate = useNavigate();
  const load = useCallback(
    async (cursor) => {
      const n = ++seq.current;
      setBusy(true);
      setError('');
      try {
        const page = await personal.inbox(unread, cursor, compact ? 3 : 20);
        if (n === seq.current)
          setData((prev) => ({ ...page, items: cursor ? [...prev.items, ...page.items] : page.items }));
      } catch (e) {
        if (n === seq.current) setError(e.message);
      } finally {
        if (n === seq.current) setBusy(false);
      }
    },
    [compact, unread],
  );
  useEffect(() => {
    setData({ items: [] });
    load();
    return () => {
      seq.current++;
    };
  }, [load]);
  async function mark(item, open) {
    try {
      if (!item.read_at) {
        setBusy(true);
        await personal.read(item.id);
        setData((prev) => ({
          ...prev,
          unread_count: Math.max(0, prev.unread_count - 1),
          items: unread
            ? prev.items.filter((i) => i.id !== item.id)
            : prev.items.map((i) => (i.id === item.id ? { ...i, read_at: true } : i)),
        }));
      }
      if (open) navigate('/operator/roster?week=' + item.roster_date);
    } catch (e) {
      showToast(e.message, { type: 'error' });
    } finally {
      setBusy(false);
    }
  }
  return (
    <MotionCard className="ws-panel">
      <div className="ws-heading">
        <h2>Notifications {data.unread_count != null && <small>· {data.unread_count} unread</small>}</h2>
        {compact ? (
          <Link to="/operator/notifications">View all</Link>
        ) : (
          <div className="ws-actions">
            <Button size="sm" variant="soft" disabled={busy} onClick={() => setUnread((v) => !v)}>
              {unread ? 'Show all' : 'Unread only'}
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => load()}>
              Refresh
            </Button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert">
          {error} <Button onClick={() => load()}>Retry</Button>
        </p>
      )}
      {data.items.map((item) => (
        <div key={item.id} className="ws-row">
          <button
            disabled={busy}
            className={'ws-notice ' + (!item.read_at ? 'new' : '')}
            onClick={() => mark(item, true)}
          >
            {item.message}
            <small>{formatSydneyDateTime(item.created_at)} · View roster</small>
          </button>
          {!item.read_at && (
            <Button size="sm" variant="soft" disabled={busy} onClick={() => mark(item, false)}>
              Mark read
            </Button>
          )}
        </div>
      ))}
      {busy
        ? 'Updating inbox…'
        : !error && !data.items.length && <p>No {unread ? 'unread ' : ''}notifications.</p>}
      {data.next_cursor && !compact && (
        <Button disabled={busy} onClick={() => load(data.next_cursor)}>
          Load more
        </Button>
      )}
    </MotionCard>
  );
}
