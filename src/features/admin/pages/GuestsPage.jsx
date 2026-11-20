import { usePageRequest } from '../../../hooks/usePageRequest';
import { mergeUniqueRecords } from '../../../utils/pagedRecords';
import { useEffect, useMemo, useState } from 'react';
import { Building2, Edit3, MapPin, Search, Trash2, UserRound } from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { IconButton } from '../../../components/common/IconButton';
import { InfiniteLoadTrigger } from '../../../components/common/InfiniteLoadTrigger';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { FilterChip } from '../../../components/common/FilterChip';
import { PageHeader } from '../../../components/common/PageHeader';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { SearchBox } from '../../../components/common/SearchBox';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { UserAvatar } from '../../../components/common/UserAvatar';
import { useToast } from '../../../hooks/useToast';
import { useAuth } from '../../../hooks/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { formatSydneyDateTime } from '../../../utils/dateTime';
import { formatMetres, safeText } from '../../../utils/formatters';
import { GuestEditorModal } from '../components/GuestEditorModal';

export default function GuestsPage() {
  const pageRequests = usePageRequest();
  const { showToast } = useToast();
  const { user } = useAuth();
  const canEdit = hasPermission(user, 'guests.edit');
  const canDelete = hasPermission(user, 'guests.delete');
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [loadError, setLoadError] = useState('');

  async function load(reset = true) {
    if (!reset && (moreLoading || !hasMore)) return;
    const request = pageRequests.begin({ reset: reset, cursor: nextCursor });
    if (!request) return;
    reset ? setLoading(true) : setMoreLoading(true);
    setLoadError('');

    try {
      const data = await adminApi.guests({
        limit: 50,
        cursor: reset ? undefined : nextCursor,
        status: status === 'all' ? undefined : status,
      });
      if (!pageRequests.isCurrent(request)) return;
      setItems((current) => mergeUniqueRecords(reset ? [] : current, data.items || []));
      setNextCursor(data.next_cursor || null);
      setHasMore(pageRequests.commit(request, { nextCursor: data.next_cursor, hasMore: data.has_more }));
    } catch (error) {
      if (!pageRequests.isCurrent(request)) return;
      setLoadError(error.message || 'Unable to load guest records.');
      showToast(error.message, { type: 'error' });
    } finally {
      if (pageRequests.finish(request)) {
        setLoading(false);
        setMoreLoading(false);
      }
    }
  }

  useEffect(() => {
    setItems([]);
    setNextCursor(null);
    setHasMore(false);
    load(true);
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? items.filter((guest) => `${guest.full_name || ''} ${guest.company_name || ''} ${guest.host_name || ''} ${guest.reason || ''}`.toLowerCase().includes(q))
      : items;
  }, [items, query]);


  const searchSuggestions = useMemo(() => {
    const seen = new Set();
    const result = [];
    items.forEach((guest) => {
      [
        [guest.full_name, guest.company_name || 'Guest'],
        [guest.company_name, 'Company'],
        [guest.host_name, 'Host'],
        [guest.reason, 'Reason'],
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

  const columns = useMemo(() => [
    {
      key: 'guest',
      header: 'Guest',
      render: (guest) => (
        <div className="table-person">
          <UserAvatar name={safeText(guest.full_name, 'Guest')} size="sm" />
          <div><strong>{safeText(guest.full_name, 'Guest')}</strong><span>Guest #{guest.id}</span></div>
        </div>
      ),
    },
    {
      key: 'company_name',
      header: 'Company',
      render: (guest) => <span className="table-inline"><Building2 size={14} />{safeText(guest.company_name, '—')}</span>,
    },
    { key: 'host_name', header: 'Host', render: (guest) => safeText(guest.host_name, '—') },
    { key: 'reason', header: 'Reason', render: (guest) => safeText(guest.reason, '—') },
    { key: 'check_in_at', header: 'Check In', render: (guest) => formatSydneyDateTime(guest.check_in_at) },
    { key: 'check_out_at', header: 'Check Out', render: (guest) => formatSydneyDateTime(guest.check_out_at) },
    {
      key: 'distance',
      header: 'Distance',
      render: (guest) => <span className="table-inline"><MapPin size={14} />{formatMetres(guest.check_in_distance ?? guest.check_out_distance)}</span>,
    },
    { key: 'status', header: 'Status', render: (guest) => <StatusBadge status={guest.status}>{guest.status}</StatusBadge> },
    (canEdit || canDelete) && {
      key: 'actions',
      header: 'Actions',
      render: (guest) => (
        <div className="table-actions">
          {canEdit && <IconButton label="Edit guest" onClick={() => setEditing(guest)}><Edit3 size={16} /></IconButton>}
          {canDelete && <IconButton label="Delete guest" className="icon-button--danger" onClick={() => setDeleting(guest)}><Trash2 size={16} /></IconButton>}
        </div>
      ),
    },
  ].filter(Boolean), [canEdit, canDelete]);

  async function remove() {
    if (!deleting || !canDelete) return;
    setDeleteBusy(true);
    try {
      await adminApi.deleteGuest(deleting.id);
      setItems((current) => current.filter((guest) => guest.id !== deleting.id));
      showToast('Guest record deleted.', { type: 'success' });
      setDeleting(null);
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally {
      setDeleteBusy(false);
    }
  }

  function replace(updated) {
    setItems((current) => current.map((guest) => guest.id === updated.id ? updated : guest));
  }

  return (
    <PageTransition className="page">
      <PageHeader
        eyebrow="Visitor management"
        title="Guests"
        subtitle="Registered, active and completed guest visits."
      />

      <div className="admin-toolbar">
        <SearchBox value={query} onChange={setQuery} placeholder="Search guest, company, host or reason…" suggestions={searchSuggestions} />
        <div className="filter-row">
          {['all', 'registered', 'checked_in', 'checked_out', 'cancelled'].map((value) => (
            <FilterChip key={value} active={status === value} onClick={() => setStatus(value)}>
              {value === 'all' ? 'All' : value.replaceAll('_', ' ')}
            </FilterChip>
          ))}
        </div>
      </div>

      <ResponsiveDataTable
        columns={columns}
        rows={visible}
        loading={loading}
        error={loadError}
        onRetry={() => load(true)}
        emptyIcon={Search}
        emptyTitle="No guests found"
        emptyMessage="Try another filter or search."
        className="responsive-data--guests"
      />

      <InfiniteLoadTrigger error={loadError}
        hasMore={hasMore}
        loading={moreLoading}
        onLoadMore={() => load(false)}
        endLabel={items.length ? 'All guest records loaded.' : 'No guest records.'}
      />

      <GuestEditorModal open={canEdit && Boolean(editing)} guest={editing} onClose={() => setEditing(null)} onSaved={replace} />
      <ConfirmDialog open={canDelete && Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={remove} title="Delete Guest?" message="This permanently deletes the guest record using the current Admin Guest API." confirmText="Delete Guest" danger loading={deleteBusy} />
    </PageTransition>
  );
}
