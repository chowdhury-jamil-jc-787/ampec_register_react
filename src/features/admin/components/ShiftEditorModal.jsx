import { useEffect, useState } from 'react';
import { shiftApi } from '../../../api/shiftApi';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { TextArea } from '../../../components/common/TextArea';
import { useToast } from '../../../hooks/useToast';

export function ShiftEditorModal({ open, shift, onClose, onSaved }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ start_time: '08:00', end_time: '17:00', break_minutes: 30, description: '', is_active: true });
  const [busy, setBusy] = useState(false);
  useEffect(() => setForm({ start_time: shift?.start_time?.slice(0,5) || '08:00', end_time: shift?.end_time?.slice(0,5) || '17:00', break_minutes: shift?.break_minutes ?? 30, description: shift?.description || '', is_active: shift?.is_active ?? true }), [shift, open]);
  function set(name, value) { setForm((current) => ({ ...current, [name]: value })); }
  async function save() {
    setBusy(true);
    try {
      const payload = { start_time: form.start_time, end_time: form.end_time, break_minutes: Number(form.break_minutes) || 0, description: form.description.trim() || null, ...(shift ? { is_active: Boolean(form.is_active) } : {}) };
      const result = shift ? await shiftApi.updateShift(shift.id, payload) : await shiftApi.createShift(payload);
      showToast(shift ? 'Shift updated.' : 'Shift created.', { type: 'success' }); onSaved?.(result); onClose();
    } catch (error) { showToast(error.message, { type: 'error' }); }
    finally { setBusy(false); }
  }
  return <Modal open={open} onClose={onClose} title={shift ? 'Edit Shift' : 'Create Shift'} subtitle="Shift name is generated automatically by the backend from start and end time." footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save}>Save Shift</Button></>}>
    <div className="form-stack"><div className="form-grid form-grid--2"><Input label="Start time" type="time" value={form.start_time} onChange={(e)=>set('start_time',e.target.value)} /><Input label="End time" type="time" value={form.end_time} onChange={(e)=>set('end_time',e.target.value)} /></div><Input label="Break minutes" type="number" min="0" value={form.break_minutes} onChange={(e)=>set('break_minutes',e.target.value)} /><TextArea label="Description" rows="3" value={form.description} onChange={(e)=>set('description',e.target.value)} /><label className="toggle-row"><div><strong>Active shift</strong><span>Available for assignment</span></div><button type="button" className={`switch ${form.is_active ? 'is-on' : ''}`} onClick={()=>set('is_active',!form.is_active)}><span /></button></label></div>
  </Modal>;
}
