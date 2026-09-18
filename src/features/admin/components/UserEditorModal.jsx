import { useEffect, useState } from 'react';
import { adminApi } from '../../../api/adminApi';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { Select } from '../../../components/common/Select';
import { useToast } from '../../../hooks/useToast';

const empty = { employee_no: '', username: '', email: '', full_name: '', department: '', position: '', access_page: 'employee', role: 'employee', is_active: true, password: '' };

export function UserEditorModal({ open, user, onClose, onSaved }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const editing = Boolean(user);

  useEffect(() => {
    setForm(user ? { ...empty, ...user, password: '', email: user.email || '', department: user.department || '', position: user.position || '' } : empty);
  }, [user, open]);

  function set(name, value) { setForm((current) => ({ ...current, [name]: value })); }

  async function save(event) {
    event.preventDefault();
    if (!form.full_name.trim() || (!editing && (!form.employee_no.trim() || !form.username.trim() || form.password.length < 12))) {
      showToast('Complete the required identity fields. New passwords need at least 12 characters.', { type: 'error' });
      return;
    }
    setBusy(true);
    try {
      const payload = {
        email: form.email.trim() || null,
        full_name: form.full_name.trim(),
        department: form.department.trim() || null,
        position: form.position.trim() || null,
        access_page: form.access_page,
        role: form.role,
        ...(editing ? { is_active: Boolean(form.is_active) } : {}),
        ...(form.password ? { password: form.password } : {}),
      };
      const result = editing
        ? await adminApi.updateUser(user.id, payload)
        : await adminApi.createUser({ employee_no: form.employee_no.trim(), username: form.username.trim(), ...payload, password: form.password });
      showToast(editing ? 'User updated.' : 'User created.', { type: 'success' });
      onSaved?.(result); onClose();
    } catch (error) { showToast(error.message, { type: 'error', title: 'Unable to save user' }); }
    finally { setBusy(false); }
  }

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit User' : 'Create User'} subtitle="Role controls backend permissions. Access Page controls frontend experience only." size="lg" footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save}>{editing ? 'Save Changes' : 'Create User'}</Button></>}>
      <form className="form-stack" onSubmit={save}>
        <div className="form-grid form-grid--2">
          <Input label="Employee No." value={form.employee_no} disabled={editing} onChange={(e) => set('employee_no', e.target.value)} placeholder="EMP001" />
          <Input label="Username" value={form.username} disabled={editing} onChange={(e) => set('username', e.target.value)} placeholder="john.smith" />
        </div>
        <Input label="Full name" value={form.full_name} onChange={(e) => set('full_name', e.target.value)} />
        <Input label="Email" type="email" value={form.email} onChange={(e) => set('email', e.target.value)} placeholder="employee@ampec.com.au" />
        <div className="form-grid form-grid--2"><Input label="Department" value={form.department} onChange={(e) => set('department', e.target.value)} /><Input label="Position" value={form.position} onChange={(e) => set('position', e.target.value)} /></div>
        <div className="form-grid form-grid--2">
          <Select label="Role" value={form.role} onChange={(e) => set('role', e.target.value)} options={[{value:'employee',label:'Employee'},{value:'operator',label:'Operator'},{value:'admin',label:'Admin'}]} />
          <Select label="Access Page" value={form.access_page} onChange={(e) => set('access_page', e.target.value)} options={[{value:'employee',label:'Employee experience'},{value:'admin',label:'Admin experience'}]} />
        </div>
        {editing && <label className="toggle-row"><div><strong>Account access</strong><span>{form.is_active ? 'User can sign in' : 'User cannot sign in'}</span></div><button type="button" className={`switch ${form.is_active ? 'is-on' : ''}`} onClick={() => set('is_active', !form.is_active)}><span /></button></label>}
        <Input label={editing ? 'New password (optional)' : 'Password'} type="password" value={form.password} onChange={(e) => set('password', e.target.value)} hint="Minimum 12 characters" />
      </form>
    </Modal>
  );
}
