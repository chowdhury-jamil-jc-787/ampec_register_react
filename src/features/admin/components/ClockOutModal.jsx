import { useEffect, useState } from 'react';
import { adminApi } from '../../../api/adminApi';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { TextArea } from '../../../components/common/TextArea';
import { useToast } from '../../../hooks/useToast';
import { combineLocalDateTime } from '../../../utils/dateTime';

export function ClockOutModal({ open, record, onClose, onSaved }) {
  const { showToast } = useToast();
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [reason, setReason] = useState('Admin correction');
  const [busy, setBusy] = useState(false);
  useEffect(() => { setDate(''); setTime(''); setReason(record?.status === 'missing_clock_out' ? 'Correct missing Clock Out' : 'Admin Clock Out'); }, [record, open]);
  async function save() {
    if (!record || !reason.trim()) return;
    setBusy(true);
    try {
      const clock = date && time ? combineLocalDateTime(date, time) : null;
      const result = await adminApi.clockOutAttendance(record.id, { reason: reason.trim(), ...(clock ? { clock_out_at: clock } : {}) });
      showToast(record.check_out_at ? 'Attendance was already complete; existing Clock Out retained.' : 'Attendance updated.', { type: 'success' }); onSaved?.(result); onClose();
    } catch (error) { showToast(error.message, { type: 'error', title: 'Unable to clock out' }); }
    finally { setBusy(false); }
  }
  return <Modal open={open} onClose={onClose} title="Admin Clock Out" subtitle={record?.status === 'missing_clock_out' ? 'Historical missing sessions normally require an explicit date and time.' : 'Active sessions can be clocked out using the backend current time.'} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save}>Save Clock Out</Button></>}>
    <div className="form-stack"><div className="form-grid form-grid--2"><Input type="date" label="Clock Out date" value={date} onChange={(e)=>setDate(e.target.value)} /><Input type="time" label="Clock Out time" value={time} onChange={(e)=>setTime(e.target.value)} /></div><TextArea label="Reason" rows="3" value={reason} onChange={(e)=>setReason(e.target.value)} /><div className="form-inline-note">Leave date/time blank for a currently active session. Repeating this action on an already completed session is idempotent.</div></div>
  </Modal>;
}
