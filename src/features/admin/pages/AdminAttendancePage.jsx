import { usePageRequest } from '../../../hooks/usePageRequest';
import { mergeUniqueRecords } from '../../../utils/pagedRecords';
import { useEffect, useMemo, useState } from 'react';
import { Clock3, Filter, LogOut, MapPin, Search, Settings2 } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { adminApi } from '../../../api/adminApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { IconButton } from '../../../components/common/IconButton';
import { InfiniteLoadTrigger } from '../../../components/common/InfiniteLoadTrigger';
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
import { formatMetres } from '../../../utils/formatters';
import { ClockOutModal } from '../components/ClockOutModal';

export default function AdminAttendancePage() {
  const pageRequests = usePageRequest();
  const { showToast } = useToast();
  const { user } = useAuth();
  const canClockOut = hasPermission(user, 'attendance.clock_out');
  const canSeeUsers = hasPermission(user, 'users.view');
  const [params, setParams] = useSearchParams();
  const [status, setStatus] = useState(params.get('status') || 'all');
  const [records, setRecords] = useState([]);
  const [users, setUsers] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(null);
  const [loadError, setLoadError] = useState('');

  async function loadUsers() {
    if (!canSeeUsers) return;
    try {
      let cursor = null;
      const all = [];
      do {
        const data = await adminApi.users({ limit: 200, cursor });
        all.push(...(data.items || []));
        cursor = data.has_more ? data.next_cursor : null;
      } while (cursor && all.length < 2000);
      setUsers(all);
    } catch {
      // Names gracefully fall back to backend user IDs.
    }
  }

  async function load(reset = true) {
    if (!reset && (moreLoading || !hasMore)) return;
    const request = pageRequests.begin({ reset: reset, cursor: nextCursor });
    if (!request) return;
    reset ? setLoading(true) : setMoreLoading(true);
    setLoadError('');

    try {
      const data = await adminApi.attendance({
        limit: 50,
        cursor: reset ? undefined : nextCursor,
        status: status === 'all' ? undefined : status,
      });
      if (!pageRequests.isCurrent(request)) return;
      setRecords((current) => mergeUniqueRecords(reset ? [] : current, data.items || []));
      setNextCursor(data.next_cursor || null);
      setHasMore(pageRequests.commit(request, { nextCursor: data.next_cursor, hasMore: data.has_more }));
    } catch (error) {
      if (!pageRequests.isCurrent(request)) return;
      setLoadError(error.message || 'Unable to load attendance records.');
      showToast(error.message, { type: 'error' });
    } finally {
      if (pageRequests.finish(request)) {
        setLoading(false);
        setMoreLoading(false);
      }
    }
  }

  useEffect(() => { loadUsers(); }, [canSeeUsers]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    setParams(status === 'all' ? {} : { status });
    setRecords([]);
    setNextCursor(null);
    setHasMore(false);
    load(true);
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const userMap = useMemo(
    () => Object.fromEntries(users.map((user) => [user.id, user])),
    [users],
  );


  const searchSuggestions = useMemo(() => {
    const seen = new Set();
    const result = [];
    users.forEach((user) => {
      [
        [user.full_name, user.employee_no || user.username || 'Employee'],
        [user.username, 'Username'],
        [user.employee_no, 'Employee number'],
      ].forEach(([title, subtitle]) => {
        const value = String(title || '').trim();
        const key = value.toLowerCase();
        if (value && !seen.has(key)) {
          seen.add(key);
          result.push({ id: `${subtitle}-${key}`, title: value, subtitle });
        }
      });
    });
    return result.slice(0, 50);
  }, [users]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter((record) => {
      const user = userMap[record.user_id] || {};
      return `${user.full_name || ''} ${user.employee_no || ''} ${user.username || ''} ${record.status || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [records, query, userMap]);

  const columns = useMemo(() => [
    {
      key: 'employee',
      header: 'Employee',
      render: (record) => {
        const user = userMap[record.user_id] || {};
        const name = user.full_name || user.username || `Employee #${record.user_id}`;
        return (
          <div className="table-person">
            <UserAvatar name={name} size="sm" />
            <div><strong>{name}</strong><span>{user.employee_no || user.position || `User ID ${record.user_id}`}</span></div>
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (record) => <StatusBadge status={record.status}>{record.status === 'missing_clock_out' ? 'Missing Clock Out' : record.status}</StatusBadge>,
    },
    {
      key: 'check_in_at',
      header: 'Clock In',
      render: (record) => <span className="table-time"><Clock3 size={14} />{formatSydneyDateTime(record.check_in_at)}</span>,
    },
    {
      key: 'check_out_at',
      header: 'Clock Out',
      render: (record) => <span className="table-time"><Clock3 size={14} />{formatSydneyDateTime(record.check_out_at)}</span>,
    },
    {
      key: 'check_in_distance',
      header: 'In Distance',
      render: (record) => <span className="table-inline"><MapPin size={14} />{formatMetres(record.check_in_distance)}</span>,
    },
    {
      key: 'check_out_distance',
      header: 'Out Distance',
      render: (record) => <span className="table-inline"><MapPin size={14} />{formatMetres(record.check_out_distance)}</span>,
    },
    canClockOut && {
      key: 'actions',
      header: 'Action',
      render: (record) => {
        const ActionIcon = record.check_out_at ? Settings2 : LogOut;
        const label = record.check_out_at ? 'Manage attendance' : 'Clock out attendance';
        return (
          <IconButton label={label} onClick={() => setSelected(record)}>
            <ActionIcon size={16} />
          </IconButton>
        );
      },
    },
  ].filter(Boolean), [userMap, canClockOut]);

  function replaceRecord(updated) {
    setRecords((items) => items.map((item) => item.id === updated.id ? updated : item));
  }

  return (
    <PageTransition className="page">
      <PageHeader
        eyebrow="Organisation attendance"
        title="Attendance Management"
        subtitle="Live and historical attendance sessions across AMPEC. Administrative clock-out remains available when required."
      />

      <div className="admin-toolbar">
        <SearchBox value={query} onChange={setQuery} placeholder="Search employee name, number or username…" suggestions={searchSuggestions} />
        <div className="filter-row">
          <Filter size={16} />
          {['all', 'checked_in', 'checked_out', 'missing_clock_out'].map((item) => (
            <FilterChip key={item} active={status === item} onClick={() => setStatus(item)}>
              {item === 'all' ? 'All' : item.replaceAll('_', ' ')}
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
        emptyTitle="No attendance found"
        emptyMessage="Try another status or search."
        className="responsive-data--attendance"
      />

      <InfiniteLoadTrigger error={loadError}
        hasMore={hasMore}
        loading={moreLoading}
        onLoadMore={() => load(false)}
        endLabel={records.length ? 'All attendance records loaded.' : 'No attendance records.'}
      />

      <ClockOutModal open={canClockOut && Boolean(selected)} record={selected} onClose={() => setSelected(null)} onSaved={replaceRecord} />
    </PageTransition>
  );
}
