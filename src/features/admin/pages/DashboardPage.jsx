import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Building2,
  CalendarHeart,
  CheckCircle2,
  Clock3,
  ClockArrowDown,
  ClockArrowUp,
  UserRound,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../../api/adminApi';
import { shiftApi } from '../../../api/shiftApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { KpiCard } from '../../../components/common/KpiCard';
import { PageHeader } from '../../../components/common/PageHeader';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { UserAvatar } from '../../../components/common/UserAvatar';
import { useAuth } from '../../../hooks/useAuth';
import { useSydneyClock } from '../../../hooks/useSydneyClock';
import { useToast } from '../../../hooks/useToast';
import { hasPermission } from '../../../utils/permissions';
import { formatSydneyTime, mondayForISO, todaySydneyISO } from '../../../utils/dateTime';
import { LeaveNotifications } from '../components/LeaveNotifications';
import { OverrideEditorModal } from '../components/OverrideEditorModal';
import { TodayAttendance } from '../components/TodayAttendance';
import { collectPages } from '../../../api/workspaceApi';
import { WeeklyRoster } from '../components/WeeklyRoster';

function addDays(iso, days) {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function normalise(value) {
  return String(value || '').trim().toLowerCase();
}

function normaliseDate(value) {
  return value ? String(value).slice(0, 10) : '';
}

function findDayShiftId(day, shifts) {
  const direct = Number(day?.shift_id);
  if (Number.isFinite(direct) && direct > 0) return direct;
  const name = normalise(day?.shift_name);
  if (!name) return null;
  const match = shifts.find((shift) => normalise(shift?.name) === name);
  const id = Number(match?.id);
  return Number.isFinite(id) ? id : null;
}

function sydneyISOFromDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Sydney', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return values.year && values.month && values.day ? `${values.year}-${values.month}-${values.day}` : null;
}

function guestIsToday(guest, today) {
  return sydneyISOFromDateTime(guest?.check_in_at) === today || sydneyISOFromDateTime(guest?.check_out_at) === today;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const can = (code) => hasPermission(user, code);
  const canSeeAttendance = can('attendance.view');
  const canSeeGuests = can('guests.view');
  const canSeeLeave = can('leave.view');
  const canSeeRoster = can('shift_roster.view');
  const canEditRoster = canSeeRoster && can('shift_overrides.manage') && can('shifts.view') && can('shift_overrides.view');
  const { showToast } = useToast();
  const { date } = useSydneyClock();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshIn, setRefreshIn] = useState(60);
  const [guestItems, setGuestItems] = useState([]);
  const [guestsLoading, setGuestsLoading] = useState(true);
  const [weekStart, setWeekStart] = useState(() => mondayForISO(todaySydneyISO()));
  const [roster, setRoster] = useState(null);
  const [rosterLoading, setRosterLoading] = useState(true);
  const [rosterError, setRosterError] = useState('');
  const rosterRequest = useRef(0);
  const supportVersion = useRef(0);
  const [shifts, setShifts] = useState([]);
  const [overrides, setOverrides] = useState([]);
  const [supportLoading, setSupportLoading] = useState(true);
  const [overrideEditor, setOverrideEditor] = useState(null);
  const [deleteOverride, setDeleteOverride] = useState(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      setDashboard(await adminApi.dashboard());
      setRefreshIn(60);
    } catch (error) {
      showToast(error.message || 'Unable to load dashboard.', { type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const loadGuests = useCallback(async () => {
    if (!canSeeGuests) { setGuestsLoading(false); return; }
    setGuestsLoading(true);
    try {
      const data = await adminApi.guests({ limit: 50 });
      setGuestItems(data?.items || []);
    } catch (error) {
      showToast(error.message || 'Unable to load today’s guests.', { type: 'error' });
    } finally {
      setGuestsLoading(false);
    }
  }, [showToast, canSeeGuests]);

  const loadRoster = useCallback(async () => {
    const request = ++rosterRequest.current;
    if (!canSeeRoster) { setRosterLoading(false); return; }
    setRosterLoading(true);
    setRosterError('');
    try {
      const nextRoster = await shiftApi.roster(weekStart);
      if (request === rosterRequest.current) setRoster(nextRoster);
    } catch (error) {
      if (request === rosterRequest.current) {
        setRosterError(error.message || 'Unable to load weekly roster.');
        showToast(error.message || 'Unable to load weekly roster.', { type: 'error' });
      }
    } finally {
      if (request === rosterRequest.current) setRosterLoading(false);
    }
  }, [weekStart, showToast, canSeeRoster]);

  const loadScheduleSupport = useCallback(async () => {
    const request=++supportVersion.current;
    if (!canEditRoster) { setSupportLoading(false); return; }
    setSupportLoading(true);
    try {
      const [shiftData, overrideData] = await Promise.all([
        collectPages(cursorId => shiftApi.listShifts({ cursorId, limit:100, active:true }), 'next_cursor_id'),
        collectPages(cursorId => shiftApi.listOverrides({cursorId,limit:100,startDate:weekStart,endDate:addDays(weekStart,6)}), 'next_cursor_id'),
      ]);
      if(request!==supportVersion.current)return;
      setShifts(shiftData);
      setOverrides(overrideData);
    } catch (error) {
      if(request!==supportVersion.current)return;
      setShifts([]);setOverrides([]);
      showToast(error.message || 'Unable to load schedule controls.', { type: 'error' });
    } finally {
      if(request===supportVersion.current) setSupportLoading(false);
    }
  }, [weekStart, showToast, canEditRoster]);

  useEffect(() => { loadDashboard(); loadGuests(); }, [loadDashboard, loadGuests]);
  useEffect(() => { loadRoster(); return () => { rosterRequest.current += 1; }; }, [loadRoster]);
  useEffect(() => { loadScheduleSupport(); }, [loadScheduleSupport]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setRefreshIn((current) => {
        if (current <= 1) {
          window.setTimeout(() => { loadDashboard(); loadGuests(); }, 0);
          return 60;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [loadDashboard, loadGuests]);

  const todayAttendance = dashboard?.today_attendance || [];
  const pendingLeave = dashboard?.pending_leave_requests ?? 0;
  const today = todaySydneyISO();

  const todayGuests = useMemo(() => guestItems
    .filter((guest) => guestIsToday(guest, today))
    .sort((a, b) => new Date(b?.check_in_at || b?.check_out_at || 0).getTime() - new Date(a?.check_in_at || a?.check_out_at || 0).getTime())
    .slice(0, 6), [guestItems, today]);

  const rosterUsers = useMemo(() => (roster?.operators || [])
    .filter((operator) => operator?.user_id != null)
    .map((operator) => ({
      ...operator,
      id: operator.user_id,
      full_name: operator.full_name || operator.username || `Employee #${operator.user_id}`,
      employee_no: operator.employee_no || '',
    })), [roster]);

  function findOverrideForDay(userId, dateValue) {
    return overrides.find((override) => Number(override?.user_id) === Number(userId) && normaliseDate(override?.override_date) === normaliseDate(dateValue));
  }

  function handleCreateSchedule() {
    const firstUser = rosterUsers[0];
    if (!firstUser) {
      showToast('No operator is available in this roster.', { type: 'info' });
      return;
    }
    const firstShift = shifts.find((shift) => shift?.is_active !== false && shift?.is_active !== 0) || shifts[0];
    setOverrideEditor({ override: null, initialUserId: firstUser.id, initialDate: mondayForISO() === weekStart ? todaySydneyISO() : weekStart, initialShiftId: firstShift?.id || null, initialOverrideType: 'off' });
  }

  async function handleEditSchedule({ operator, day }) {
    const userId = operator?.user_id;
    const dayDate = normaliseDate(day?.date);
    if (!userId || !dayDate) return;

    try {
      let existing = findOverrideForDay(userId, dayDate);
      if (!existing && day?.override_id) existing = await shiftApi.getOverride(day.override_id);
      if (existing) {
        setOverrideEditor({ override: existing });
        return;
      }

      const shiftId = findDayShiftId(day, shifts);
      const dayStatus = normalise(day?.status || day?.display);
      setOverrideEditor({
        override: null,
        initialUserId: userId,
        initialDate: dayDate,
        initialShiftId: shiftId,
        initialOverrideType: dayStatus === 'off' ? 'on' : shiftId ? 'shift_change' : 'off',
      });
    } catch (error) {
      showToast(error.message || 'Unable to open this schedule day.', { type: 'error' });
    }
  }

  async function handleDeleteSchedule({ operator, day }) {
    const userId = operator?.user_id;
    const dayDate = normaliseDate(day?.date);
    if (!userId || !dayDate) return;
    try {
      let existing = findOverrideForDay(userId, dayDate);
      if (!existing && day?.override_id) existing = await shiftApi.getOverride(day.override_id);
      if (!existing) {
        showToast('This day is controlled by the recurring shift assignment. There is no day override to remove.', { type: 'info' });
        return;
      }
      setDeleteOverride({ override: existing, operator, day });
    } catch (error) {
      showToast(error.message || 'Unable to prepare this override for deletion.', { type: 'error' });
    }
  }

  async function confirmDeleteOverride() {
    const id = deleteOverride?.override?.id;
    if (!id) return setDeleteOverride(null);
    setDeleteOverride(null);
    try {
      await shiftApi.deleteOverride(id);
      showToast('Day override removed.', { type: 'success' });
      await Promise.all([loadRoster(), loadScheduleSupport()]);
    } catch (error) {
      showToast(error.message || 'Unable to delete day override.', { type: 'error' });
    }
  }

  async function handleOverrideSaved() {
    setOverrideEditor(null);
    await Promise.all([loadRoster(), loadScheduleSupport()]);
  }

  const guestColumns = [
    {
      key: 'guest',
      header: 'Guest',
      render: (guest) => <div className="table-person"><UserAvatar name={guest.full_name || 'Guest'} size="sm" /><div><span>{guest.full_name || `Guest #${guest.id}`}</span><small>Guest #{guest.id}</small></div></div>,
    },
    {
      key: 'company',
      header: 'Company / Host',
      render: (guest) => <div className="table-stack"><span><Building2 size={13} />{guest.company_name || 'No company'}</span><small>Host: {guest.host_name || '—'}</small></div>,
    },
    { key: 'in', header: 'In', render: (guest) => <span className="table-time table-time--in">{formatSydneyTime(guest.check_in_at)}</span> },
    { key: 'out', header: 'Out', render: (guest) => <span className="table-time table-time--out">{formatSydneyTime(guest.check_out_at)}</span> },
    { key: 'status', header: 'Status', render: (guest) => <StatusBadge status={guest.status}>{guest.status}</StatusBadge> },
  ];

  return (
    <PageTransition className="page dashboard-page">
      <PageHeader
        eyebrow="Operations overview"
        title={`Welcome, ${user?.full_name?.split(' ')[0] || user?.username || 'Team'}`}
        subtitle={date}
        actions={(
          <div className="dashboard-head-actions">
            {can('shift_assignments.view') && <Button size="sm" variant="soft" onClick={()=>navigate('/admin/people?tab=assignments')}>Assignments</Button>}
            {canSeeLeave && <LeaveNotifications fallbackCount={pendingLeave} />}
            <span className="dashboard-refresh-countdown"><Clock3 size={14} />{loading ? 'Updating…' : `Refresh in ${refreshIn}s`}</span>
          </div>
        )}
      />

      <section className="kpi-grid dashboard-kpi-grid">
        <KpiCard loading={loading && !dashboard} label="Clock In" value={dashboard?.total_clock_in_today ?? 0} icon={ClockArrowUp} tone="indigo" note="Arrivals today" onClick={canSeeAttendance ? () => navigate('/admin/attendance?status=checked_in') : undefined} delay={0.02} />
        <KpiCard loading={loading && !dashboard} label="Clock Out" value={dashboard?.total_clock_out_today ?? 0} icon={ClockArrowDown} tone="green" note="Completed today" onClick={canSeeAttendance ? () => navigate('/admin/attendance?status=checked_out') : undefined} delay={0.05} />
        <KpiCard loading={loading && !dashboard} label="Guests" value={dashboard?.guests_today ?? 0} icon={BadgeCheck} tone="amber" note="Visitors today" onClick={canSeeGuests ? () => navigate('/admin/guests') : undefined} delay={0.08} />
        <KpiCard loading={loading && !dashboard} label="On Leave" value={dashboard?.leave_today ?? 0} icon={CalendarHeart} tone="rose" note={`${pendingLeave} pending`} onClick={canSeeLeave ? () => navigate('/admin/leave') : undefined} delay={0.11} />
      </section>

      <section className="dashboard-attendance-section">
        {canSeeAttendance && <TodayAttendance loading={loading} items={todayAttendance} onOpenAll={() => navigate('/admin/attendance')} />}
      </section>

      {(canSeeGuests || canSeeLeave) && <section className="dashboard-secondary-grid">
        {canSeeGuests && <div className="dashboard-panel dashboard-guests-card">
          <div className="panel-heading">
            <div className="panel-heading__title"><span className="panel-heading__icon panel-heading__icon--amber"><UserRound size={18} /></span><div><span className="eyebrow">Today</span><h2>Today&apos;s Guests</h2><p>Visitors who checked in during the current Sydney day.</p></div></div>
            <button type="button" className="panel-link" onClick={() => navigate('/admin/guests')}>View all</button>
          </div>
          <ResponsiveDataTable columns={guestColumns} rows={todayGuests} loading={guestsLoading} emptyIcon={UserRound} emptyTitle="No guests today" emptyMessage="Today’s visitors will appear here after check-in." className="responsive-data--dashboard" />
        </div>}

        {canSeeLeave && <div className={`dashboard-panel dashboard-leave-card ${pendingLeave > 0 ? 'has-pending' : 'is-clear'}`}>
          <div className="panel-heading">
            <div className="panel-heading__title"><span className="panel-heading__icon"><CalendarHeart size={18} /></span><div><span className="eyebrow">Leave management</span><h2>Approval Queue</h2><p>Review employee leave requests and certificates.</p></div></div>
            <span className="dashboard-leave-card__count">{pendingLeave}</span>
          </div>
          <div className="dashboard-leave-card__body">
            <div className="dashboard-leave-card__metric"><span>Pending requests</span><strong>{pendingLeave}</strong></div>
            <div className="dashboard-leave-card__state"><span className="dashboard-leave-card__state-icon">{pendingLeave > 0 ? <Clock3 size={16} /> : <CheckCircle2 size={16} />}</span><div><strong>{pendingLeave > 0 ? 'Review required' : 'Nothing pending'}</strong><span>{pendingLeave > 0 ? 'Open Leave Management to review requests.' : 'All leave requests are currently up to date.'}</span></div></div>
            <Button variant="soft" onClick={() => navigate('/admin/leave')}>Open Leave Management</Button>
          </div>
        </div>}
      </section>}

      {canSeeRoster && <section className="dashboard-roster-section">
        <WeeklyRoster
          data={roster}
          error={rosterError}
          onRetry={loadRoster}
          loading={rosterLoading || (canEditRoster && supportLoading)}
          todayAttendance={todayAttendance}
          onPrevious={() => setWeekStart((value) => addDays(value, -7))}
          onNext={() => setWeekStart((value) => addDays(value, 7))}
          onToday={() => setWeekStart(mondayForISO(todaySydneyISO()))}
          onCreateSchedule={canEditRoster ? handleCreateSchedule : undefined}
          onEditSchedule={canEditRoster ? handleEditSchedule : undefined}
          onDeleteSchedule={canEditRoster ? handleDeleteSchedule : undefined}
        />
      </section>}

      <OverrideEditorModal
        open={Boolean(overrideEditor) && canEditRoster}
        override={overrideEditor?.override || null}
        users={rosterUsers}
        shifts={shifts}
        initialUserId={overrideEditor?.initialUserId || null}
        initialDate={overrideEditor?.initialDate || ''}
        initialShiftId={overrideEditor?.initialShiftId || null}
        initialOverrideType={overrideEditor?.initialOverrideType || 'off'}
        onClose={() => setOverrideEditor(null)}
        onSaved={handleOverrideSaved}
      />

      <ConfirmDialog
        open={Boolean(deleteOverride) && canEditRoster}
        onClose={() => setDeleteOverride(null)}
        onConfirm={confirmDeleteOverride}
        title="Remove Day Override?"
        message={deleteOverride ? `Remove the override for ${deleteOverride?.operator?.full_name || deleteOverride?.operator?.username || `Employee #${deleteOverride?.operator?.user_id}`} on ${deleteOverride?.day?.date || deleteOverride?.override?.override_date || 'this date'}? The recurring shift assignment will remain.` : ''}
        confirmText="Remove Override"
        danger
      />
    </PageTransition>
  );
}
