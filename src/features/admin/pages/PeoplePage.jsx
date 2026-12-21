import { usePageRequest } from '../../../hooks/usePageRequest';
import { mergeUniqueRecords } from '../../../utils/pagedRecords';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarClock, CalendarRange, Clock8, Edit3, Plus, Search, ShieldCheck, Trash2, UsersRound } from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { shiftApi } from '../../../api/shiftApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { FilterChip } from '../../../components/common/FilterChip';
import { IconButton } from '../../../components/common/IconButton';
import { InfiniteLoadTrigger } from '../../../components/common/InfiniteLoadTrigger';
import { PageHeader } from '../../../components/common/PageHeader';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { SearchBox } from '../../../components/common/SearchBox';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { UserAvatar } from '../../../components/common/UserAvatar';
import { useDebounce } from '../../../hooks/useDebounce';
import { useToast } from '../../../hooks/useToast';
import { useAuth } from '../../../hooks/useAuth';
import { teams, collectPages } from '../../../api/workspaceApi';
import { hasPermission, WORKFORCE_TABS } from '../../../utils/permissions';
import { formatSydneyDate } from '../../../utils/dateTime';
import { titleCase } from '../../../utils/formatters';
import { AssignmentEditorModal } from '../components/AssignmentEditorModal';
import { OverrideEditorModal } from '../components/OverrideEditorModal';
import { ShiftEditorModal } from '../components/ShiftEditorModal';
import { UserEditorModal } from '../components/UserEditorModal';

const TABS = [
  { key: 'users', label: 'Users', singular: 'User', icon: UsersRound },
  { key: 'shifts', label: 'Shifts', singular: 'Shift', icon: Clock8 },
  { key: 'assignments', label: 'Assignments', singular: 'Assignment', icon: CalendarRange },
  { key: 'overrides', label: 'Day Overrides', singular: 'Override', icon: CalendarClock },
];

const WEEK_DAYS = [
  ['monday', 'M'],
  ['tuesday', 'T'],
  ['wednesday', 'W'],
  ['thursday', 'T'],
  ['friday', 'F'],
  ['saturday', 'S'],
  ['sunday', 'S'],
];

function nameOf(users, id) {
  const user = users.find((item) => Number(item.id) === Number(id));
  return user?.full_name || user?.username || `User #${id}`;
}

function shiftName(shifts, id) {
  return shifts.find((item) => Number(item.id) === Number(id))?.name || `Shift #${id}`;
}

export default function PeoplePage() {
  const usersGate = usePageRequest();
  const shiftsGate = usePageRequest();
  const assignmentsGate = usePageRequest();
  const overridesGate = usePageRequest();
  const refreshGate = usePageRequest();
  const { showToast } = useToast();
  const { user } = useAuth();
  const can = (code) => {
    if (user.role!=='admin' && ['users.edit','users.create'].includes(code)) return false;
    if (user.role==='employee' && code==='users.view' && !hasPermission(user,'teams.view')) return false;
    return hasPermission(user,code);
  };
  const availableTabs = TABS.filter((item) => can(WORKFORCE_TABS.find((rule) => rule.key === item.key)?.view));
  const [tab, setTab] = useState(() => availableTabs.find(t=>t.key===new URLSearchParams(window.location.search).get('tab'))?.key || availableTabs[0]?.key || 'users');
  const canCreate = tab === 'users' ? can('users.create') : can(WORKFORCE_TABS.find((rule) => rule.key === tab)?.manage);
  const canManageTab = tab === 'users' ? can('users.edit') : can(WORKFORCE_TABS.find((rule) => rule.key === tab)?.manage);
  const [operators,setOperators] = useState([]);
  const [choices,setChoices] = useState([]);
  const [users, setUsers] = useState([]);
  const [userCursor, setUserCursor] = useState(null);
  const [userMore, setUserMore] = useState(false);
  const [shifts, setShifts] = useState([]);
  const [shiftCursor, setShiftCursor] = useState(null);
  const [shiftMore, setShiftMore] = useState(false);
  const [assignments, setAssignments] = useState([]);
  const [assignmentCursor, setAssignmentCursor] = useState(null);
  const [assignmentMore, setAssignmentMore] = useState(false);
  const [overrides, setOverrides] = useState([]);
  const [overrideCursor, setOverrideCursor] = useState(null);
  const [overrideMore, setOverrideMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [active, setActive] = useState('all');
  const [editor, setEditor] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [loadError, setLoadError] = useState('');
  const query = useDebounce(search, 220).trim().toLowerCase();

  useEffect(() => {
    if (!availableTabs.some((item) => item.key === tab)) setTab(availableTabs[0]?.key || 'users');
  }, [tab, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadUsers = useCallback(async (append = false) => {
    // The generic directory endpoint is unscoped. Supervisors use their own team list.
    if (!can('users.view') || user.role==='employee') return;
    const request = usersGate.begin({ reset: !append, cursor: userCursor });
    if (!request) return;
    try {
      const data = await adminApi.users({ limit: 100, cursor: append ? userCursor : undefined });
      if (!usersGate.isCurrent(request)) return;
      setUsers((current) => mergeUniqueRecords(append ? current : [], data.items || []));
      setUserCursor(data.next_cursor ?? null);
      setUserMore(usersGate.commit(request, { nextCursor: data.next_cursor, hasMore: data.has_more }));
    } catch (error) {
      if (usersGate.isCurrent(request)) throw error;
    } finally { usersGate.finish(request); }
  }, [userCursor, user, usersGate]);

  const loadShifts = useCallback(async (append = false) => {
    if (!can('shifts.view')) return;
    const request = shiftsGate.begin({ reset: !append, cursor: shiftCursor });
    if (!request) return;
    try {
      const data = await shiftApi.listShifts({ limit: 100, cursorId: append ? shiftCursor : undefined });
      if (!shiftsGate.isCurrent(request)) return;
      setShifts((current) => mergeUniqueRecords(append ? current : [], data.items || []));
      setShiftCursor(data.next_cursor_id ?? null);
      setShiftMore(shiftsGate.commit(request, { nextCursor: data.next_cursor_id, hasMore: data.has_more }));
    } catch (error) {
      if (shiftsGate.isCurrent(request)) throw error;
    } finally { shiftsGate.finish(request); }
  }, [shiftCursor, user, shiftsGate]);

  const loadAssignments = useCallback(async (append = false) => {
    if (!can('shift_assignments.view')) return;
    const request = assignmentsGate.begin({ reset: !append, cursor: assignmentCursor });
    if (!request) return;
    try {
      const data = await shiftApi.listAssignments({ limit: 100, cursorId: append ? assignmentCursor : undefined });
      if (!assignmentsGate.isCurrent(request)) return;
      setAssignments((current) => mergeUniqueRecords(append ? current : [], data.items || []));
      setAssignmentCursor(data.next_cursor_id ?? null);
      setAssignmentMore(assignmentsGate.commit(request, { nextCursor: data.next_cursor_id, hasMore: data.has_more }));
    } catch (error) {
      if (assignmentsGate.isCurrent(request)) throw error;
    } finally { assignmentsGate.finish(request); }
  }, [assignmentCursor, user, assignmentsGate]);

  const loadOverrides = useCallback(async (append = false) => {
    if (!can('shift_overrides.view')) return;
    const request = overridesGate.begin({ reset: !append, cursor: overrideCursor });
    if (!request) return;
    try {
      const data = await shiftApi.listOverrides({ limit: 100, cursorId: append ? overrideCursor : undefined });
      if (!overridesGate.isCurrent(request)) return;
      setOverrides((current) => mergeUniqueRecords(append ? current : [], data.items || []));
      setOverrideCursor(data.next_cursor_id ?? null);
      setOverrideMore(overridesGate.commit(request, { nextCursor: data.next_cursor_id, hasMore: data.has_more }));
    } catch (error) {
      if (overridesGate.isCurrent(request)) throw error;
    } finally { overridesGate.finish(request); }
  }, [overrideCursor, user, overridesGate]);


  const refreshAll = useCallback(async () => {
    const request = refreshGate.begin({ reset: true });
    setLoading(true);
    setLoadError('');
    try {
      const [people, options] = await Promise.all([
        can('teams.view') && user.role === 'employee' ? teams.operators() : [],
        can('shifts.view') && user.role === 'employee' ? collectPages(cursorId => shiftApi.listShifts({limit:100, cursorId, active:true}), 'next_cursor_id') : [],
        loadUsers(false), loadShifts(false), loadAssignments(false), loadOverrides(false)]);
      if (refreshGate.isCurrent(request)) {
        setOperators(people);
        setChoices(options);
        if(user.role==='employee') setUsers(people.map(p=>({...p,role:'operator',is_active:true})));
      }
    } catch (error) {
      if (!refreshGate.isCurrent(request)) return;
      setLoadError(error.message || 'Unable to load workforce data.');
      showToast(error.message, { type: 'error' });
    } finally {
      if (refreshGate.finish(request)) setLoading(false);
    }
  }, [loadUsers, loadShifts, loadAssignments, loadOverrides, showToast]);

  useEffect(() => { refreshAll(); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const visibleUsers = useMemo(() => users.filter((user) => {
    if (role !== 'all' && user.role !== role) return false;
    if (active !== 'all' && Boolean(user.is_active) !== (active === 'active')) return false;
    if (!query) return true;
    return [user.full_name, user.username, user.employee_no, user.email, user.department, user.position, user.role]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(query);
  }), [users, query, role, active]);

  const visibleShifts = useMemo(
    () => shifts.filter((shift) => !query || [shift.name, shift.description, shift.start_time, shift.end_time].filter(Boolean).join(' ').toLowerCase().includes(query)),
    [shifts, query],
  );

  const schedulePeople = user.role === 'employee' ? operators : users;
  const visibleAssignments = useMemo(
    () => assignments.filter((item) => !query || `${nameOf(schedulePeople, item.user_id)} ${shiftName(shifts, item.shift_id)}`.toLowerCase().includes(query)),
    [assignments, schedulePeople, shifts, query],
  );

  const visibleOverrides = useMemo(
    () => overrides.filter((item) => !query || `${nameOf(schedulePeople, item.user_id)} ${shiftName(shifts, item.shift_id)} ${item.override_type} ${item.reason || ''}`.toLowerCase().includes(query)),
    [overrides, schedulePeople, shifts, query],
  );

  const userColumns = useMemo(() => [
    {
      key: 'user',
      header: 'User',
      render: (user) => (
        <div className="table-person">
          <UserAvatar name={user.full_name || user.username} size="sm" />
          <div><strong>{user.full_name || user.username}</strong>{user.username && <span>@{user.username}</span>}</div>
        </div>
      ),
    },
    { key: 'employee_no', header: 'Employee No.', render: (user) => user.employee_no || '—' },
    { key: 'department', header: 'Department', render: (user) => user.department || '—' },
    { key: 'position', header: 'Position', render: (user) => user.position || '—' },
    { key: 'role', header: 'Role', render: (user) => <StatusBadge status={user.role}>{titleCase(user.role)}</StatusBadge> },
    user.role!=='employee' && { key: 'access_page', header: 'Access', render: (user) => <span className="soft-badge"><ShieldCheck size={12} />{titleCase(user.access_page)} UI</span> },
    { key: 'status', header: 'Status', render: (user) => <StatusBadge status={user.is_active ? 'active' : 'inactive'}>{user.is_active ? 'Active' : 'Inactive'}</StatusBadge> },
    can('users.edit') && { key: 'actions', header: 'Action', render: (user) => <IconButton label="Edit user" onClick={() => setEditor({ type: 'user', item: user })}><Edit3 size={16} /></IconButton> },
  ].filter(Boolean), [user]);

  const shiftColumns = useMemo(() => [
    { key: 'name', header: 'Shift', render: (shift) => <div className="table-stack"><strong>{shift.name}</strong><span>{shift.description || 'No description'}</span></div> },
    { key: 'time', header: 'Time', render: (shift) => `${shift.start_time?.slice(0, 5) || '—'} - ${shift.end_time?.slice(0, 5) || '—'}` },
    { key: 'break_minutes', header: 'Break', render: (shift) => `${shift.break_minutes ?? 0} min` },
    { key: 'status', header: 'Status', render: (shift) => <StatusBadge status={shift.is_active ? 'active' : 'inactive'}>{shift.is_active ? 'Active' : 'Inactive'}</StatusBadge> },
    can('shifts.manage') && {
      key: 'actions',
      header: 'Actions',
      render: (shift) => (
        <div className="table-actions">
          <IconButton label="Edit shift" onClick={() => setEditor({ type: 'shift', item: shift })}><Edit3 size={16} /></IconButton>
          <IconButton label="Delete shift" className="icon-button--danger" onClick={() => setConfirm({ type: 'shift', item: shift })}><Trash2 size={16} /></IconButton>
        </div>
      ),
    },
  ].filter(Boolean), [user]);

  const assignmentColumns = useMemo(() => [
    { key: 'employee', header: 'Operator', render: (item) => nameOf(schedulePeople, item.user_id) },
    { key: 'shift', header: 'Shift', render: (item) => shiftName(shifts, item.shift_id) },
    {
      key: 'period',
      header: 'Effective Period',
      render: (item) => <div className="table-stack"><strong>{formatSydneyDate(item.effective_from)}</strong><span>{item.effective_to ? `to ${formatSydneyDate(item.effective_to)}` : 'Ongoing'}</span></div>,
    },
    {
      key: 'week',
      header: 'Week',
      render: (item) => (
        <div className="mini-week mini-week--table">
          {WEEK_DAYS.map(([day, label]) => <span key={day} className={item[`${day}_on`] ? 'is-on' : ''}>{label}</span>)}
        </div>
      ),
    },
    { key: 'status', header: 'Status', render: (item) => <StatusBadge status={item.is_active ? 'active' : 'inactive'}>{item.is_active ? 'Active' : 'Inactive'}</StatusBadge> },
    can('shift_assignments.manage') && {
      key: 'actions',
      header: 'Actions',
      render: (item) => (
        <div className="table-actions">
          <IconButton label="Edit assignment" onClick={() => setEditor({ type: 'assignment', item })}><Edit3 size={16} /></IconButton>
          <IconButton label="Delete assignment" className="icon-button--danger" onClick={() => setConfirm({ type: 'assignment', item })}><Trash2 size={16} /></IconButton>
        </div>
      ),
    },
  ].filter(Boolean), [schedulePeople, shifts, user]);

  const overrideColumns = useMemo(() => [
    { key: 'employee', header: 'Operator', render: (item) => nameOf(schedulePeople, item.user_id) },
    { key: 'override_date', header: 'Date', render: (item) => formatSydneyDate(item.override_date) },
    { key: 'override_type', header: 'Type', render: (item) => <StatusBadge status={item.override_type}>{titleCase(item.override_type)}</StatusBadge> },
    { key: 'shift', header: 'Shift', render: (item) => item.shift_id ? shiftName(shifts, item.shift_id) : '—' },
    { key: 'reason', header: 'Reason', render: (item) => item.reason || '—' },
    can('shift_overrides.manage') && {
      key: 'actions',
      header: 'Actions',
      render: (item) => (
        <div className="table-actions">
          <IconButton label="Edit override" onClick={() => setEditor({ type: 'override', item })}><Edit3 size={16} /></IconButton>
          <IconButton label="Delete override" className="icon-button--danger" onClick={() => setConfirm({ type: 'override', item })}><Trash2 size={16} /></IconButton>
        </div>
      ),
    },
  ].filter(Boolean), [schedulePeople, shifts, user]);

  function createForTab() {
    if (!canCreate) return;
    setEditor({
      type: tab === 'users' ? 'user' : tab === 'shifts' ? 'shift' : tab === 'assignments' ? 'assignment' : 'override',
      item: null,
    });
  }

  async function runDelete() {
    if (!canManageTab || !confirm) return;
    const target = confirm;
    setConfirm(null);
    try {
      if (target.type === 'shift') await shiftApi.deleteShift(target.item.id);
      if (target.type === 'assignment') await shiftApi.deleteAssignment(target.item.id);
      if (target.type === 'override') await shiftApi.deleteOverride(target.item.id);
      showToast(`${titleCase(target.type)} deleted.`, { type: 'success' });
      await refreshAll();
    } catch (error) {
      showToast(error.message, { type: 'error' });
    }
  }

  const currentRows = tab === 'users' ? visibleUsers : tab === 'shifts' ? visibleShifts : tab === 'assignments' ? visibleAssignments : visibleOverrides;
  const currentColumns = tab === 'users' ? userColumns : tab === 'shifts' ? shiftColumns : tab === 'assignments' ? assignmentColumns : overrideColumns;
  const hasMore = tab === 'users' ? userMore : tab === 'shifts' ? shiftMore : tab === 'assignments' ? assignmentMore : overrideMore;
  const activeTab = availableTabs.find((item) => item.key === tab) || availableTabs[0];

  async function loadMore() {
    if (loading || !hasMore) return;
    const request = refreshGate.begin({ cursor: tab });
    if (!request) return;
    setLoadError('');
    setLoading(true);
    try {
      if (tab === 'users') await loadUsers(true);
      if (tab === 'shifts') await loadShifts(true);
      if (tab === 'assignments') await loadAssignments(true);
      if (tab === 'overrides') await loadOverrides(true);
    } catch (error) {
      if (!refreshGate.isCurrent(request)) return;
      setLoadError(error.message || 'Unable to load more workforce records.');
      showToast(error.message, { type: 'error' });
    } finally {
      if (refreshGate.finish(request)) setLoading(false);
    }
  }

  const searchSuggestions = useMemo(() => {
    const source = tab === 'users' ? users : tab === 'shifts' ? shifts : tab === 'assignments' ? assignments : overrides;
    const seen = new Set();
    const result = [];
    source.forEach((item) => {
      const candidates = [
        item.full_name,
        item.username,
        item.employee_no,
        item.email,
        item.name,
        item.shift_name,
        item.user_name,
        item.override_type,
      ];
      candidates.forEach((candidate) => {
        const value = String(candidate || '').trim();
        const key = value.toLowerCase();
        if (value && !seen.has(key)) {
          seen.add(key);
          result.push({ id: `${tab}-${key}`, title: value, subtitle: activeTab?.label || 'Workforce' });
        }
      });
    });
    return result.slice(0, 50);
  }, [tab, users, shifts, assignments, overrides, activeTab]);

  return (
    <PageTransition className="page people-page">
      <PageHeader
        eyebrow="Workforce setup"
        title="Users & Shift Management"
        subtitle="Manage identities, generated shifts, weekly assignments and schedule overrides"
        actions={(
          <div className="page-action-row">
            {canCreate && <Button size="sm" icon={Plus} onClick={createForTab}>Add {activeTab?.singular}</Button>}
          </div>
        )}
      />

      <div className="segmented-tabs">
        {availableTabs.map(({ key, label, icon: Icon }) => (
          <button
            type="button"
            key={key}
            className={tab === key ? 'is-active' : ''}
            onClick={() => { setTab(key); setSearch(''); }}
          >
            <Icon size={17} />
            <span>{label}</span>
            <small>{key === 'users' ? users.length : key === 'shifts' ? shifts.length : key === 'assignments' ? assignments.length : overrides.length}</small>
          </button>
        ))}
      </div>

      <div className="admin-toolbar people-toolbar">
        <SearchBox value={search} onChange={setSearch} placeholder={`Search ${activeTab?.label.toLowerCase()}...`} suggestions={searchSuggestions} />
        {tab === 'users' && (
          <div className="toolbar-filters">
            <div className="chip-row">{['all', 'employee', 'operator', 'admin'].map((item) => <FilterChip key={item} active={role === item} onClick={() => setRole(item)}>{titleCase(item)}</FilterChip>)}</div>
            <div className="chip-row">{['all', 'active', 'inactive'].map((item) => <FilterChip key={item} active={active === item} onClick={() => setActive(item)}>{titleCase(item)}</FilterChip>)}</div>
          </div>
        )}
        <span className="result-count">{currentRows.length} shown</span>
      </div>

      <ResponsiveDataTable
        columns={currentColumns}
        rows={currentRows}
        loading={loading}
        error={loadError}
        onRetry={refreshAll}
        emptyIcon={activeTab?.icon}
        emptyTitle={`No ${activeTab?.label.toLowerCase()}`}
        emptyMessage="Try another search/filter or create a new record."
        className="responsive-data--workforce"
      />

      <InfiniteLoadTrigger error={loadError}
        hasMore={hasMore}
        loading={loading}
        onLoadMore={loadMore}
        endLabel={`All ${activeTab?.label.toLowerCase()} loaded.`}
      />

      <UserEditorModal open={Boolean(editor?.type === 'user' && (editor.item ? can('users.edit') : can('users.create')))} user={editor?.item || null} onClose={() => setEditor(null)} onSaved={refreshAll} />
      <ShiftEditorModal open={Boolean(editor?.type === 'shift' && can('shifts.manage'))} shift={editor?.item || null} onClose={() => setEditor(null)} onSaved={refreshAll} />
      <AssignmentEditorModal open={Boolean(editor?.type === 'assignment' && can('shift_assignments.manage'))} assignment={editor?.item || null} users={operators} shifts={choices} onClose={() => setEditor(null)} onSaved={refreshAll} />
      <OverrideEditorModal open={Boolean(editor?.type === 'override' && can('shift_overrides.manage'))} override={editor?.item || null} users={operators} shifts={choices} onClose={() => setEditor(null)} onSaved={refreshAll} />

      <ConfirmDialog
        open={Boolean(confirm) && canManageTab}
        onClose={() => setConfirm(null)}
        onConfirm={runDelete}
        title={`Delete ${titleCase(confirm?.type || '')}?`}
        message={confirm?.type === 'assignment'
          ? 'Assignments can be permanently deleted even when current or historical.'
          : confirm?.type === 'override'
            ? 'Deleting the override returns that date to the normal shift schedule.'
            : 'A shift with assignment/override history may need to be deactivated instead of deleted.'}
        confirmText="Delete"
        danger
      />
    </PageTransition>
  );
}
