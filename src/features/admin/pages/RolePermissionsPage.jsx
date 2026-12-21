import { useReducedMotionPreference as useReducedMotion } from '../../../hooks/useMotionPreferences';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, KeyRound, LockKeyhole, RefreshCw, RotateCcw, Save, ShieldCheck, UsersRound } from 'lucide-react';
import { motion } from 'motion/react';
import { permissionApi } from '../../../api/permissionApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { PageHeader } from '../../../components/common/PageHeader';
import { Select } from '../../../components/common/Select';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { eligible, hasPermission } from '../../../utils/permissions';

const ROLES = [
  { value: 'admin', label: 'Admin' },
  { value: 'operator', label: 'Operator' },
  { value: 'employee', label: 'Employee' },
];
const GROUPS = [
  ['dashboard', 'Dashboard'], ['users', 'Users'], ['teams','Teams'], ['attendance', 'Attendance'],
  ['guests', 'Guests'], ['leave', 'Leave'], ['shifts', 'Shifts'],
  ['shift_assignments', 'Shift Assignments'], ['shift_overrides', 'Shift Overrides'],
  ['shift_roster', 'Shift Roster'], ['permissions', 'Permissions'],
];
const LABELS = Object.fromEntries(GROUPS);
const isCode = (item) => item && typeof item.code === 'string' && item.code.length > 0;
const errorMessage = (error) => {
  if (error?.status === 401) return 'Your session has expired. Sign in again to continue.';
  if (error?.status === 403) return 'Your role no longer has permission for this operation. Refresh your account access.';
  if (error?.status === 409) return error.message || 'The permission update conflicts with current server data. Reload and try again.';
  if (error?.status === 422) return error.message || 'One or more selected permission codes were rejected by the server.';
  return error?.message || 'Unable to load role permissions. Please try again.';
};

export default function RolePermissionsPage() {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const reduceMotion = useReducedMotion();
  const canManage = hasPermission(user, 'permissions.manage');
  const [role, setRole] = useState('operator');
  const [catalog, setCatalog] = useState([]);
  const [selected, setSelected] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [retained,setRetained]=useState([]);
  const sequence = useRef(0);

  const load = useCallback(async (targetRole) => {
    const requestId = ++sequence.current;
    setLoading(true);
    setError('');
    setSaveError('');
    try {
      const [catalogResponse, roleResponse] = await Promise.all([
        permissionApi.list(),
        permissionApi.forRole(targetRole),
      ]);
      if (requestId !== sequence.current) return;
      const entries = (Array.isArray(catalogResponse) ? catalogResponse : catalogResponse?.items || [])
        .filter(entry => isCode(entry) && eligible(targetRole, entry.code));
      const distinct = [...new Map(entries.map((entry) => [entry.code, entry])).values()];
      const active = Array.isArray(roleResponse?.permissions) ? roleResponse.permissions : [];
      const verified = [...new Set(active.filter((code) => distinct.some((entry) => entry.code === code)))];
      // PUT replaces all grants. Preserve legacy grants outside this editor.
      setRetained(active.filter(code=>!verified.includes(code)));
      setCatalog(distinct);
      setSelected(verified);
      setSaved(verified);
    } catch (err) {
      if (requestId !== sequence.current) return;
      setError(errorMessage(err));
      if (err?.status === 403 || err?.status === 401) refreshUser().catch(() => {});
    } finally {
      if (requestId === sequence.current) setLoading(false);
    }
  }, [refreshUser]);

  useEffect(() => {
    load(role);
    return () => { sequence.current += 1; };
  }, [load, role]);

  const grouped = useMemo(() => {
    const groups = new Map(GROUPS.map(([key, label]) => [key, { key, label, items: [] }]));
    catalog.forEach((entry) => {
      const key = entry.code.split('.')[0];
      if (!groups.has(key)) groups.set(key, { key, label: LABELS[key] || key, items: [] });
      groups.get(key).items.push(entry);
    });
    return [...groups.values()].filter((group) => group.items.length > 0);
  }, [catalog]);
  const selectedSet = useMemo(() => new Set(selected), [selected]);
  const changed = useMemo(() => selected.length !== saved.length || selected.some((code) => !saved.includes(code)), [selected, saved]);
  const readOnly = role === 'admin' || !canManage;
  const disabled = loading || saving || readOnly;

  function toggle(code) {
    if (disabled) return;
    setSaveError('');
    setSelected((current) => current.includes(code) ? current.filter((item) => item !== code) : [...current, code]);
  }

  async function save() {
    if (readOnly || saving || loading || !changed) return;
    setSaving(true);
    setSaveError('');
    try {
      // The PUT request replaces the ENTIRE list for the role, not only changed codes.
      const response = await permissionApi.update(role, [...selected,...retained]);
      const accepted = Array.isArray(response?.permissions) ? response.permissions : selected;
      const clean = [...new Set(accepted)].filter(code=>eligible(role,code));
      setSelected(clean);
      setSaved(clean);
      showToast(`${ROLES.find((item) => item.value === role)?.label} permissions saved for every user in that role.`, { type: 'success' });
      // A successful PUT is committed even if the subsequent /auth/me refresh fails.
      refreshUser().catch(() => showToast('Permissions saved, but account access could not be refreshed. Reload your session to see the latest access.', { type: 'info' }));
    } catch (err) {
      const message = errorMessage(err);
      setSaveError(message);
      showToast(message, { type: 'error' });
      if (err?.status === 403 || err?.status === 401) refreshUser().catch(() => {});
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageTransition className="page role-permissions-page">
      <PageHeader
        eyebrow="System access"
        title="Role Permission Management"
        subtitle="Configure access for every Operator or Employee account. Admin permissions are permanent."
        actions={<Button variant="soft" size="sm" icon={RefreshCw} disabled={saving} onClick={() => load(role)}>Reload from server</Button>}
      />

      <section className="permission-overview" aria-label="Role permissions overview">
        <div className="permission-role-picker">
          <span className="permission-role-picker__icon"><UsersRound size={22} /></span>
          <div className="permission-role-picker__control">
            <Select label="Select role" value={role} disabled={saving} onChange={(event) => setRole(event.target.value)} options={ROLES} />
            <p>Permission changes apply to <strong>all users</strong> with the selected role.</p>
          </div>
        </div>
        <div className="permission-summary">
          <span className="permission-summary__icon"><ShieldCheck size={20} /></span>
          <div><span>Permissions assigned</span><strong>{loading ? '—' : `${selected.length} / ${catalog.length}`}</strong></div>
          <span className={`permission-status ${readOnly ? 'is-read-only' : ''}`}>
            {role === 'admin' ? 'Permanent access' : canManage ? 'Editable' : 'View only'}
          </span>
        </div>
      </section>

      {role === 'admin' && <div className="permission-notice" role="status"><LockKeyhole size={18} /><span>Admin permissions are fixed. Scheduling is reserved for supervisors.</span></div>}
      {!canManage && role !== 'admin' && <div className="permission-notice" role="status"><LockKeyhole size={18} /><span>You can view permissions, but only users with <code>permissions.manage</code> can save changes.</span></div>}

      {!loading && !error && retained.length>0 && <p className="permission-notice">Existing grants outside this editor will be retained · {retained.join(', ')}</p>}
      {error && (
        <div className="permission-error" role="alert">
          <AlertCircle size={24} />
          <div><strong>Unable to load permissions</strong><p>{error}</p></div>
          <Button size="sm" variant="soft" icon={RefreshCw} onClick={() => load(role)}>Retry</Button>
        </div>
      )}

      {!error && loading && <div className="permission-module-grid" aria-label="Loading permissions">
        {Array.from({ length: 6 }, (_, index) => (
          <div className="permission-module permission-module--skeleton" key={index}>
            <span className="skeleton-line skeleton-line--wide" />
            {Array.from({ length: 3 }, (_, itemIndex) => <span className="skeleton-line" key={itemIndex} />)}
          </div>
        ))}
      </div>}

      {!error && !loading && (
        <>
          <div className="permission-grid-header">
            <div><KeyRound size={19} /><h2>Module access</h2><span>{catalog.length} available permissions</span></div>
            {!readOnly && <button className="permission-link" type="button" disabled={!changed || saving} onClick={() => { setSelected(saved); setSaveError(''); }}><RotateCcw size={15}/> Reset changes</button>}
          </div>
          {grouped.length === 0 ? <div className="permission-error"><AlertCircle size={22}/><p>No permission codes were returned by the API.</p><Button variant="soft" onClick={() => load(role)}>Retry</Button></div>
            : <div className="permission-module-grid">
              {grouped.map((group, index) => {
                const count = group.items.filter((item) => selectedSet.has(item.code)).length;
                return (
                  <motion.section
                    className="permission-module"
                    key={group.key}
                    initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.25, delay: reduceMotion ? 0 : Math.min(index * 0.035, 0.24) }}
                  >
                    <div className="permission-module__head">
                      <div><span className="permission-module__icon"><ShieldCheck size={17} /></span><h3>{group.label}</h3></div>
                      <span className="permission-module__count">{count}/{group.items.length}</span>
                    </div>
                    <div className="permission-module__body">
                      {group.items.map((item) => {
                        const checked = selectedSet.has(item.code);
                        return (
                          <label className={`permission-item ${checked ? 'is-checked' : ''} ${readOnly ? 'is-read-only' : ''}`} key={item.code}>
                            <input type="checkbox" checked={checked} disabled={disabled} onChange={() => toggle(item.code)} />
                            <span className="permission-item__box" aria-hidden="true">{checked && <Check size={13} strokeWidth={3} />}</span>
                            <span className="permission-item__details"><strong>{item.name || item.code}</strong><code>{item.code}</code>{item.description && <small>{item.description}</small>}</span>
                          </label>
                        );
                      })}
                    </div>
                  </motion.section>
                );
              })}
            </div>}

          {saveError && <div className="permission-error" role="alert"><AlertCircle size={20}/><p>{saveError}</p><Button variant="soft" size="sm" icon={RefreshCw} onClick={() => load(role)}>Reload role</Button></div>}
          <footer className="permission-save-bar">
            <div className="permission-save-bar__message">
              {role === 'admin' ? <LockKeyhole size={18} /> : changed ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
              <span>{role === 'admin' ? 'Admin access is permanent and read-only.' : !canManage ? 'You have view-only access.' : changed ? 'Unsaved permission changes' : 'All changes saved'}</span>
            </div>
            {role !== 'admin' && canManage && <div className="permission-actions">
              <Button variant="ghost" disabled={!changed || saving} icon={RotateCcw} onClick={() => { setSelected(saved); setSaveError(''); }}>Reset</Button>
              <Button icon={Save} loading={saving} disabled={!changed || catalog.length === 0} onClick={save}>Save permissions</Button>
            </div>}
          </footer>
        </>
      )}
    </PageTransition>
  );
}
