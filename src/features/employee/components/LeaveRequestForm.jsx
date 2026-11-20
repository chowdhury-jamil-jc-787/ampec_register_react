import { useMemo, useState } from 'react';
import { CalendarDays, Paperclip, Send } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { TextArea } from '../../../components/common/TextArea';
import { LEAVE_TYPES } from '../../../config/appConstants';
import { leaveApi } from '../../../api/leaveApi';
import { useToast } from '../../../hooks/useToast';

function datesBetween(start, end) {
  if (!start || !end) return [];
  const result = [];
  const current = new Date(`${start}T12:00:00Z`);
  const last = new Date(`${end}T12:00:00Z`);
  while (current <= last) {
    result.push(current.toISOString().slice(0, 10));
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return result;
}

export function LeaveRequestForm({ onCreated, onCancel }) {
  const { showToast } = useToast();
  const [leaveType, setLeaveType] = useState('annual_leave');
  const [otherLeaveType, setOtherLeaveType] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [reason, setReason] = useState('');
  const [certificate, setCertificate] = useState(null);
  const [busy, setBusy] = useState(false);
  const dateCount = useMemo(() => datesBetween(start, end).length, [start, end]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const dates = datesBetween(start, end);
    if (!dates.length) {
      showToast('Choose a valid leave date range.', { type: 'error' });
      return;
    }
    setBusy(true);
    try {
      let request = await leaveApi.create({
        leave_type: leaveType,
        ...(leaveType === 'others' && otherLeaveType.trim() ? { other_leave_type: otherLeaveType.trim() } : {}),
        dates,
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      });
      if (certificate && leaveType === 'sick_leave') {
        await leaveApi.uploadCertificate(request.id, certificate);
        request = await leaveApi.detail(request.id);
      }
      showToast('Leave request submitted successfully.', { type: 'success' });
      setStart(''); setEnd(''); setReason(''); setCertificate(null); setOtherLeaveType('');
      onCreated?.(request);
    } catch (error) {
      showToast(error.message, { type: 'error', title: 'Leave request failed' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="leave-form form-stack" onSubmit={submit} aria-busy={busy}>
      <Select label="Leave type" value={leaveType} onChange={(e) => setLeaveType(e.target.value)} options={LEAVE_TYPES.map(({ value, label }) => ({ value, label }))} />
      {leaveType === 'others' && <Input label="Other leave type" value={otherLeaveType} onChange={(e) => setOtherLeaveType(e.target.value)} placeholder="Describe leave type" />}
      <div className="form-grid form-grid--2">
        <Input label="From" type="date" value={start} onChange={(e) => { setStart(e.target.value); if (!end || end < e.target.value) setEnd(e.target.value); }} icon={CalendarDays} />
        <Input label="To" type="date" min={start || undefined} value={end} onChange={(e) => setEnd(e.target.value)} icon={CalendarDays} />
      </div>
      {dateCount > 0 && <div className="form-inline-note">{dateCount} calendar day{dateCount === 1 ? '' : 's'} selected. Weekend exclusion is applied by the backend.</div>}
      <TextArea label="Reason" rows="3" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Optional reason or notes" />
      {leaveType === 'sick_leave' && (
        <label className="file-drop">
          <Paperclip size={18} />
          <div><strong>{certificate ? certificate.name : 'Doctor certificate'}</strong><span>Optional now; image only, maximum 10 MiB.</span></div>
          <input type="file" accept="image/*" onChange={(e) => setCertificate(e.target.files?.[0] || null)} />
        </label>
      )}
      <div className="form-actions leave-form__actions">
        {onCancel && <Button variant="ghost" disabled={busy} onClick={onCancel}>Cancel</Button>}
        <Button type="submit" loading={busy} icon={Send}>Submit leave request</Button>
      </div>
    </form>
  );
}
