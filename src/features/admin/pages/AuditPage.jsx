import { usePageRequest } from '../../../hooks/usePageRequest';
import { mergeUniqueRecords } from '../../../utils/pagedRecords';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, Fingerprint, Globe2, Search } from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { InfiniteLoadTrigger } from '../../../components/common/InfiniteLoadTrigger';
import { PageHeader } from '../../../components/common/PageHeader';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { SearchBox } from '../../../components/common/SearchBox';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { useToast } from '../../../hooks/useToast';
import { formatSydneyDateTime } from '../../../utils/dateTime';
import { safeText, titleCase } from '../../../utils/formatters';

function eventLabel(value) {
  return String(value || '')
    .split('.')
    .map((part) => titleCase(part))
    .join(' · ');
}

export default function AuditPage() {
  const pageRequests = usePageRequest();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [eventType, setEventType] = useState('');
  const [loadError, setLoadError] = useState('');

  const load = useCallback(async ({ append = false } = {}) => {
    if (append && (moreLoading || !hasMore)) return;
    const request = pageRequests.begin({ reset: !append, cursor: cursor });
    if (!request) return;
    append ? setMoreLoading(true) : setLoading(true);
    setLoadError('');

    try {
      const data = await adminApi.audit({
        limit: 50,
        cursor: append ? cursor : undefined,
        eventType: eventType || undefined,
      });
      if (!pageRequests.isCurrent(request)) return;
      setItems((current) => mergeUniqueRecords(!append ? [] : current, data.items || []));
      setCursor(data.next_cursor || null);
      setHasMore(pageRequests.commit(request, { nextCursor: data.next_cursor, hasMore: data.has_more }));
    } catch (error) {
      if (!pageRequests.isCurrent(request)) return;
      setLoadError(error.message || 'Unable to load audit events.');
      showToast(error.message || 'Unable to load audit events.', { type: 'error' });
    } finally {
      if (pageRequests.finish(request)) {
        setLoading(false);
        setMoreLoading(false);
      }
    }
  }, [cursor, eventType, hasMore, moreLoading, showToast]);

  useEffect(() => {
    setCursor(null);
    setItems([]);
    setHasMore(false);
    load({ append: false });
  }, [eventType]); // eslint-disable-line react-hooks/exhaustive-deps


  const searchSuggestions = useMemo(() => {
    const seen = new Set();
    const result = [];
    items.forEach((item) => {
      [
        [item.event_type, 'Event type'],
        [item.actor_type, 'Actor type'],
        [item.target_type, 'Target type'],
        [item.ip_address, 'IP address'],
      ].forEach(([title, subtitle]) => {
        const value = String(title || '').trim();
        const key = value.toLowerCase();
        if (value && !seen.has(key)) {
          seen.add(key);
          result.push({ id: `${subtitle}-${key}`, title: value, subtitle });
        }
      });
    });
    return result.slice(0, 40);
  }, [items]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => [
      item.event_type,
      item.actor_type,
      item.actor_user_id,
      item.target_type,
      item.target_id,
      item.request_id,
      item.ip_address,
      item.user_agent,
    ].filter((value) => value !== null && value !== undefined).join(' ').toLowerCase().includes(q));
  }, [items, search]);

  const columns = useMemo(() => [
    {
      key: 'event',
      header: 'Event',
      render: (item) => <div className="table-primary"><Activity size={15} /><span>{eventLabel(item.event_type)}</span></div>,
    },
    {
      key: 'actor',
      header: 'Actor',
      render: (item) => <div className="table-stack"><strong>{titleCase(item.actor_type)}</strong><span>{item.actor_user_id ? `User #${item.actor_user_id}` : 'System'}</span></div>,
    },
    {
      key: 'target',
      header: 'Target',
      render: (item) => <div className="table-stack"><strong>{safeText(titleCase(item.target_type), '—')}</strong><span>{item.target_id ? `#${item.target_id}` : '—'}</span></div>,
    },
    {
      key: 'request',
      header: 'Request / IP',
      render: (item) => <div className="table-stack"><span className="table-mono"><Fingerprint size={13} />{safeText(item.request_id)}</span><span className="table-mono"><Globe2 size={13} />{safeText(item.ip_address)}</span></div>,
    },
    {
      key: 'status',
      header: 'Type',
      render: (item) => <StatusBadge status="completed">{titleCase(item.event_type?.split('.')?.[0] || 'event')}</StatusBadge>,
    },
    {
      key: 'created',
      header: 'Date / Time',
      render: (item) => formatSydneyDateTime(item.created_at),
    },
  ], []);

  return (
    <PageTransition className="page audit-page">
      <PageHeader
        eyebrow="Security & accountability"
        title="Audit Trail"
        subtitle="Newest system activity first. Search locally or filter by an exact backend event type."
      />

      <div className="admin-toolbar audit-toolbar">
        <SearchBox value={search} onChange={setSearch} placeholder="Search event, actor, target, request or IP…" suggestions={searchSuggestions} />
        <label className="audit-event-filter">
          <span>Exact event type</span>
          <input value={eventType} onChange={(event) => setEventType(event.target.value)} placeholder="attendance.check_in" />
        </label>
      </div>

      <ResponsiveDataTable
        columns={columns}
        rows={visible}
        loading={loading}
        error={loadError}
        onRetry={() => load({ append: false })}
        emptyIcon={Activity}
        emptyTitle="No audit events"
        emptyMessage="No audit records match the current search or event filter."
      />

      <InfiniteLoadTrigger error={loadError}
        hasMore={hasMore}
        loading={moreLoading}
        onLoadMore={() => load({ append: true })}
        endLabel={items.length ? 'All audit events loaded.' : 'No audit events.'}
      />
    </PageTransition>
  );
}
