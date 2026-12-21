import { useEffect, useRef, useState } from 'react';
import { shiftApi } from '../../../api/shiftApi';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { Select } from '../../../components/common/Select';
import { TextArea } from '../../../components/common/TextArea';
import { useToast } from '../../../hooks/useToast';
import { todaySydneyISO } from '../../../utils/dateTime';

import { applyOverrides } from '../../../utils/scheduling';
const initial = {
  user_id: '',
  override_date: '',
  override_type: 'off',
  shift_id: '',
  reason: '',
};

export function OverrideEditorModal({
  open,
  override,
  users = [],
  shifts = [],
  initialUserId = null,
  initialDate = '',
  initialShiftId = null,
  initialOverrideType = 'off',
  onClose,
  onSaved,
}) {
  const { showToast } = useToast();
  const [form, setForm] = useState(initial);
  const [until, setUntil] = useState('');
  const [report, setReport] = useState(null);
  const [progress, setProgress] = useState('');
  const active = useRef(false);
  useEffect(() => {
    active.current = open;
    return () => {
      active.current = false;
    };
  }, [open]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setReport(null);
    setUntil(override?.override_date || initialDate || todaySydneyISO());
    if (override) {
      setForm({
        user_id: String(override.user_id),
        override_date: override.override_date,
        override_type: override.override_type,
        shift_id: override.shift_id ? String(override.shift_id) : '',
        reason: override.reason || '',
      });
      return;
    }

    const defaultShift = shifts.find((item) => item.is_active)?.id || shifts[0]?.id || '';
    setForm({
      ...initial,
      user_id: initialUserId ? String(initialUserId) : users[0]?.id ? String(users[0].id) : '',
      shift_id: initialShiftId ? String(initialShiftId) : defaultShift ? String(defaultShift) : '',
      override_date: initialDate || todaySydneyISO(),
      override_type: initialOverrideType || 'off',
    });
  }, [override, open, users, shifts, initialUserId, initialDate, initialShiftId, initialOverrideType]);

  function set(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  function close() {
    if (busy) return;
    if (report) onSaved?.();
    onClose();
  }
  async function save() {
    if (busy || !active.current) return;
    if (!form.user_id || !form.override_date) {
      showToast('Choose an operator and date.', { type: 'error' });
      return;
    }
    if (form.override_type !== 'off' && !form.shift_id) {
      showToast('On and shift-change overrides require a shift.', { type: 'error' });
      return;
    }

    setBusy(true);
    try {
      const payload = {
        ...(override ? {} : { user_id: Number(form.user_id), override_date: form.override_date }),
        override_type: form.override_type,
        shift_id: form.override_type === 'off' ? null : Number(form.shift_id),
        reason: form.reason.trim() || null,
      };
      if (override) {
        await shiftApi.updateOverride(override.id, payload);
        showToast('Day override updated.', { type: 'success' });
      } else {
        const result = await applyOverrides(
          form.override_date,
          until,
          (date) => {
            if (!active.current) throw Error('Scheduling stopped.');
            return shiftApi.createOverride({ ...payload, override_date: date });
          },
          setProgress,
        );
        if (result.failed.length) {
          setReport(result);
          return;
        }
        showToast(result.saved + ' override(s) saved.', { type: 'success' });
      }
      onSaved?.();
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
      onClose={close}
      title={report ? 'Override results' : override ? 'Edit Day Override' : 'Create Day Override'}

      size="lg"
      footer={
        report ? (
          <Button onClick={close}>Done</Button>
        ) : (
          <>
            <Button disabled={busy} variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button loading={busy} onClick={save}>
              Save Override
            </Button>
          </>
        )
      }
    >
      {report ? (
        <div role="alert" className="form-stack">
          <strong>{report.saved} saved</strong>
          {report.failed.map((f) => (
            <p key={f.date}>
              {f.date} · {f.message}
            </p>
          ))}
        </div>
      ) : (
        <fieldset className="form-stack ws-fields" disabled={busy}>
          {busy && !override && <span role="status">Saving {progress}…</span>}
          <Select
            label="Operator"
            value={form.user_id}
            disabled={Boolean(override)}
            onChange={(event) => set('user_id', event.target.value)}
            options={users.map((user) => ({
              value: user.id,
              label: `${user.full_name || user.username} · ${user.employee_no || `User #${user.id}`}`,
            }))}
          />
          <div className="form-grid form-grid--2">
            <Input
              label="From date"
              type="date"
              value={form.override_date}
              disabled={Boolean(override)}
              onChange={(e) => {
                const d = e.target.value;
                if (until === form.override_date || until < d) setUntil(d);
                set('override_date', d);
              }}
            />
            <Input
              label="To date"
              type="date"
              value={until}
              disabled={Boolean(override)}
              min={form.override_date}
              onChange={(e) => setUntil(e.target.value)}
            />
          </div>
          <Select
            label="Override type"
            value={form.override_type}
            onChange={(event) => set('override_type', event.target.value)}
            options={[
              { value: 'off', label: 'Off · normal On day becomes Off' },
              { value: 'on', label: 'On · normal Off day becomes On' },
              { value: 'shift_change', label: 'Shift change · use another shift for this day' },
            ]}
          />
          {form.override_type !== 'off' && (
            <Select
              label="Shift"
              value={form.shift_id}
              onChange={(event) => set('shift_id', event.target.value)}
              options={shifts
                .filter((item) => item.is_active)
                .map((shift) => ({ value: shift.id, label: shift.name }))}
            />
          )}
          <TextArea
            label="Reason"
            rows="3"
            maxLength={500}
            value={form.reason}
            onChange={(event) => set('reason', event.target.value)}
          />
        </fieldset>
      )}
    </Modal>
  );
}
