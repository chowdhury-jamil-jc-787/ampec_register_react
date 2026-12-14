import { useEffect, useState } from 'react';
import { adminApi } from '../../../api/adminApi';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { Select } from '../../../components/common/Select';
import { useToast } from '../../../hooks/useToast';

const MIN_PASSWORD_LENGTH = 12;

const empty = {
  employee_no: '',
  username: '',
  email: '',
  full_name: '',
  department: '',
  position: '',
  access_page: 'employee',
  role: 'employee',
  is_active: true,
  password: '',
};

function validatePassword(password, editing) {
  if (editing && !password) return '';
  if (!password) return 'Password is required.';
  if (Array.from(password).length < MIN_PASSWORD_LENGTH) {
    return `Password must contain at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return '';
}

export function UserEditorModal({ open, user, onClose, onSaved }) {
  const { showToast } = useToast();
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const editing = Boolean(user);

  useEffect(() => {
    setForm(user ? {
      ...empty,
      ...user,
      password: '',
      email: user.email || '',
      department: user.department || '',
      position: user.position || '',
    } : empty);
    setSubmitted(false);
  }, [user, open]);

  const passwordError = validatePassword(form.password, editing);
  const showPasswordError = submitted || form.password.length > 0;

  function set(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function save(event) {
    event?.preventDefault();
    if (busy) return;

    setSubmitted(true);

    if (!form.full_name.trim() || (!editing && (
      !form.employee_no.trim() || !form.username.trim()
    ))) {
      showToast('Complete the required identity fields.', {
        type: 'error',
      });
      return;
    }

    if (passwordError) {
      showToast(passwordError, { type: 'error' });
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
        : await adminApi.createUser({
            employee_no: form.employee_no.trim(),
            username: form.username.trim(),
            ...payload,
            password: form.password,
          });

      showToast(editing ? 'User updated.' : 'User created.', {
        type: 'success',
      });

      setForm((current) => ({ ...current, password: '' }));
      onSaved?.(result);
      onClose();
    } catch (error) {
      showToast(error.message || 'Unable to save user.', {
        type: 'error',
        title: 'Unable to save user',
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => { if (!busy) onClose(); }}
      title={editing ? 'Edit User' : 'Create User'}
      subtitle="Role controls backend permissions. Access Page controls frontend experience only."
      size="lg"
      footer={
        <>
          <Button variant="ghost" disabled={busy} onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} onClick={save}>
            {editing ? 'Save Changes' : 'Create User'}
          </Button>
        </>
      }
    >
      <form className="form-stack" onSubmit={save}>
        <div className="form-grid form-grid--2">
          <Input
            label="Employee No."
            value={form.employee_no}
            disabled={editing || busy}
            onChange={(e) => set('employee_no', e.target.value)}
            placeholder="EMP001"
          />
          <Input
            label="Username"
            value={form.username}
            disabled={editing || busy}
            onChange={(e) => set('username', e.target.value)}
            placeholder="john.smith"
          />
        </div>

        <Input
          label="Full name"
          value={form.full_name}
          disabled={busy}
          onChange={(e) => set('full_name', e.target.value)}
        />

        <Input
          label="Email"
          type="email"
          value={form.email}
          disabled={busy}
          onChange={(e) => set('email', e.target.value)}
          placeholder="employee@ampec.com.au"
        />

        <div className="form-grid form-grid--2">
          <Input
            label="Department"
            value={form.department}
            disabled={busy}
            onChange={(e) => set('department', e.target.value)}
          />
          <Input
            label="Position"
            value={form.position}
            disabled={busy}
            onChange={(e) => set('position', e.target.value)}
          />
        </div>

        <div className="form-grid form-grid--2">
          <Select
            label="Role"
            value={form.role}
            disabled={busy}
            onChange={(e) => set('role', e.target.value)}
            options={[
              { value: 'employee', label: 'Employee' },
              { value: 'operator', label: 'Operator' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
          <Select
            label="Access Page"
            value={form.access_page}
            disabled={busy}
            onChange={(e) => set('access_page', e.target.value)}
            options={[
              { value: 'employee', label: 'Employee experience' },
              { value: 'admin', label: 'Admin experience' },
            ]}
          />
        </div>

        {editing && (
          <label className="toggle-row">
            <div>
              <strong>Account access</strong>
              <span>
                {form.is_active ? 'User can sign in' : 'User cannot sign in'}
              </span>
            </div>
            <button
              type="button"
              className={`switch ${form.is_active ? 'is-on' : ''}`}
              role="switch"
              aria-label="Account access"
              aria-checked={Boolean(form.is_active)}
              disabled={busy}
              onClick={() => set('is_active', !form.is_active)}
            >
              <span />
            </button>
          </label>
        )}

        <Input
          label={editing ? 'New password (optional)' : 'Password'}
          type="password"
          autoComplete="new-password"
          value={form.password}
          disabled={busy}
          onChange={(e) => set('password', e.target.value)}
          error={showPasswordError ? passwordError : undefined}
          hint={editing
            ? 'Leave blank to keep the current password. New passwords require at least 12 characters.'
            : 'Minimum 12 characters'}
        />
      </form>
    </Modal>
  );
}