import { useEffect, useState } from 'react';
import { shiftApi } from '../../../api/shiftApi';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { Select } from '../../../components/common/Select';
import { useToast } from '../../../hooks/useToast';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
export function AssignmentEditorModal({ open, assignment, users = [], shifts = [], onClose, onSaved }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({
    user_id: '',
    shift_id: '',
    effective_from: '',
    effective_to: '',
    monday_on: true,
    tuesday_on: true,
    wednesday_on: true,
    thursday_on: true,
    friday_on: true,
    saturday_on: false,
    sunday_on: false,
  });
  const [busy, setBusy] = useState(false);
  useEffect(
    () =>
      setForm((current) =>
        assignment
          ? {
              ...current,
              ...assignment,
              user_id: String(assignment.user_id),
              shift_id: String(assignment.shift_id),
              effective_to: assignment.effective_to || '',
            }
          : {
              effective_from: '',
              effective_to: '',
              ...Object.fromEntries(DAYS.map((day, i) => [day + '_on', i < 5])),
              user_id: users[0]?.id ? String(users[0].id) : '',
              shift_id: shifts[0]?.id ? String(shifts[0].id) : '',
            },
      ),
    [assignment, open, users, shifts],
  );
  function set(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }
  async function save() {
    if (!form.user_id || !form.shift_id || !form.effective_from)
      return showToast('Choose an operator, shift and start date.', { type: 'error' });
    setBusy(true);
    try {
      const payload = {
        ...(assignment ? {} : { user_id: Number(form.user_id) }),
        shift_id: Number(form.shift_id),
        effective_from: form.effective_from,
        effective_to: form.effective_to || null,
        ...Object.fromEntries(DAYS.map((day) => [`${day}_on`, Boolean(form[`${day}_on`])])),
      };
      const result = assignment
        ? await shiftApi.updateAssignment(assignment.id, payload)
        : await shiftApi.createAssignment(payload);
      showToast(assignment ? 'Assignment updated.' : 'Assignment created.', { type: 'success' });
      onSaved?.(result);
      onClose();
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={assignment ? 'Edit Shift Assignment' : 'Create Shift Assignment'}
      subtitle="Set the effective period and normal weekly on/off pattern."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={busy} onClick={save}>
            Save Assignment
          </Button>
        </>
      }
    >
      <div className="form-stack">
        <div className="form-grid form-grid--2">
          <Select
            label="Operator"
            disabled={!!assignment}
            value={form.user_id}
            onChange={(e) => set('user_id', e.target.value)}
            options={users.map((u) => ({
              value: u.id,
              label: `${u.full_name || u.username} · ${u.employee_no}`,
            }))}
          />
          <Select
            label="Shift"
            value={form.shift_id}
            onChange={(e) => set('shift_id', e.target.value)}
            options={shifts.map((s) => ({ value: s.id, label: s.name }))}
          />
        </div>
        <div className="form-grid form-grid--2">
          <Input
            label="Effective from"
            type="date"
            value={form.effective_from}
            onChange={(e) => set('effective_from', e.target.value)}
          />
          <Input
            label="Effective to"
            type="date"
            value={form.effective_to}
            onChange={(e) => set('effective_to', e.target.value)}
          />
        </div>
        <div className="weekday-picker">
          {DAYS.map((day) => (
            <button
              type="button"
              key={day}
              className={form[`${day}_on`] ? 'is-on' : ''}
              onClick={() => set(`${day}_on`, !form[`${day}_on`])}
            >
              <strong>{day.slice(0, 3).toUpperCase()}</strong>
              <span>{form[`${day}_on`] ? 'On' : 'Off'}</span>
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
