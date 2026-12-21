import { useEffect, useState } from 'react';
import { teams } from '../../../api/workspaceApi';
import { useAuth } from '../../../hooks/useAuth';
import { Button } from '../../../components/common/Button';
import { Select } from '../../../components/common/Select';
import { ConfirmDialog } from '../../../components/common/ConfirmDialog';
import { PageTransition } from '../../../components/animation/PageTransition';
import { MotionCard } from '../../../components/animation/MotionCard';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { UserPlus, Search, RefreshCw } from 'lucide-react';
import { hasPermission } from '../../../utils/permissions';

const option = (p) => ({ value: p.id, label: p.full_name + ' · ' + p.employee_no });
export default function TeamsPage() {
  const { user } = useAuth();
  const manage = hasPermission(user, 'teams.manage');
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [changeError, setChangeError] = useState('');
  const [people, setPeople] = useState([]);
  const [leads, setLeads] = useState([]);
  const [lead, setLead] = useState('');
  const [links, setLinks] = useState([]);
  const [pick, setPick] = useState('');
  const [remove, setRemove] = useState(null);
  const [version, reload] = useState(0);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let current = true;
    setBusy(true);
    setError('');
    setLinks([]);
    setPick('');
    Promise.all([
      teams.operators(),
      manage ? teams.supervisors() : Promise.resolve([]),
      manage && lead ? teams.memberships(lead) : Promise.resolve([]),
    ])
      .then(([operators, supervisors, memberships]) => {
        if (!current) return;
        setPeople(operators);
        setLeads(supervisors);
        setLinks(memberships);
        if (manage && supervisors.length && !supervisors.some((s) => String(s.id) === lead))
          setLead(String(supervisors[0].id));
      })
      .catch((e) => {
        if (current) setError(e.message);
      })
      .finally(() => {
        if (current) setBusy(false);
      });
    return () => {
      current = false;
    };
  }, [version, lead, manage]);
  async function change(id, active) {
    if (!manage || !lead || !id || busy) return;
    setChangeError('');
    setBusy(true);
    setError('');
    try {
      await teams.set(lead, id, active);
      setAdding(false);
      setQuery('');
      reload((v) => v + 1);
    } catch (e) {
      if (active) setChangeError(e.message);
      else setError(e.message);
      setBusy(false);
    } finally {
      setRemove(null);
    }
  }
  const ids = new Set(links.map((l) => l.operator_id));
  const assigned = people.filter((p) => !manage || ids.has(p.id));
  const available = people.filter((p) => !ids.has(p.id));
  const supervisor = manage ? leads.find((s) => String(s.id) === lead) : user;
  const search = query.trim().toLowerCase();
  const rows = assigned.filter((p) =>
    [p.employee_no, p.full_name, p.department, p.position].join(' ').toLowerCase().includes(search),
  );
  const columns = [
    { key: 'full_name', header: 'Operator', render: (p) => <strong>{p.full_name}</strong> },
    { key: 'employee_no', header: 'Employee ID' },
    { key: 'department', header: 'Department' },
    { key: 'position', header: 'Position' },
    { key: 'supervisor', header: 'Supervisor', render: () => supervisor?.full_name || '—' },
    ...(manage
      ? [
          {
            key: 'action',
            header: 'Action',
            render: (p) => (
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => setRemove(p)}>
                Remove
              </Button>
            ),
          },
        ]
      : []),
  ];
  return (
    <PageTransition className="page">
      <MotionCard className="ws-panel team-directory" hoverLift={false}>
        <div className="ws-heading">
          <h2>{manage ? 'Team assignments' : 'My team'}</h2>
          <div className="ws-actions">
            <Button
              variant="soft"
              icon={RefreshCw}
              size="sm"
              disabled={busy}
              onClick={() => reload((v) => v + 1)}
            >
              Refresh
            </Button>
            {manage && (
              <Button
                icon={UserPlus}
                disabled={busy || !supervisor || !!error}
                onClick={() => {
                  setPick('');
                  setChangeError('');
                  setAdding(true);
                }}
              >
                Assign Operator
              </Button>
            )}
          </div>
        </div>
        <div className="team-filters">
          {manage && (
            <Select
              label="Supervisor"
              disabled={busy || !leads.length}
              value={lead}
              options={leads.map(option)}
              onChange={(e) => {
                setLead(String(e.target.value));
                setQuery('');
              }}
            />
          )}
          <Input
            type="search"
            icon={Search}
            label="Find an operator"
            placeholder="Name, ID, department or position"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <span className="eyebrow" aria-live="polite">
          {busy
            ? 'Updating team…'
            : search
              ? 'Matches · ' + rows.length + ' of ' + assigned.length
              : 'Assigned operators · ' + assigned.length}
        </span>
        <ResponsiveDataTable
          className="team-data"
          columns={columns}
          rows={rows}
          error={error}
          onRetry={() => reload((v) => v + 1)}
          loading={busy}
          emptyTitle={
            search
              ? 'No matching operators'
              : manage && !leads.length
                ? 'No active supervisors'
                : 'No assigned operators'
          }
          emptyMessage={
            search
              ? 'Try another name or employee ID.'
              : manage && leads.length
                ? 'Use Assign Operator to add someone to this team.'
                : 'Team members will appear here.'
          }
        />
      </MotionCard>
      <Modal
        open={adding && manage}
        title="Assign Operator"
        size="sm"
        onClose={() => {
          if (!busy) setAdding(false);
        }}
        footer={
          <>
            <Button variant="ghost" disabled={busy} onClick={() => setAdding(false)}>
              Cancel
            </Button>
            <Button loading={busy} disabled={!pick || !supervisor} onClick={() => change(pick, true)}>
              Save assignment
            </Button>
          </>
        }
      >
        <div className="form-stack">
          <div className="dc-summary">
            <small>Supervisor</small>
            <strong>
              {supervisor?.full_name} · {supervisor?.employee_no}
            </strong>
          </div>
          {available.length ? (
            <Select
              label="Operator"
              disabled={busy}
              value={pick}
              options={[{ value: '', label: 'Select an operator' }, ...available.map(option)]}
              onChange={(e) => setPick(e.target.value)}
            />
          ) : (
            <p>No more operators are available for this supervisor.</p>
          )}
          {changeError && <p role="alert">{changeError}</p>}
        </div>
      </Modal>
      <ConfirmDialog
        open={!!remove}
        title="Remove operator?"
        message={
          'Remove ' +
          remove?.full_name +
          ' from this team? Scheduled shifts and attendance history will remain.'
        }
        confirmText="Remove"
        loading={busy}
        onClose={() => setRemove(null)}
        onConfirm={() => change(remove.id, false)}
        danger
      />
    </PageTransition>
  );
}
