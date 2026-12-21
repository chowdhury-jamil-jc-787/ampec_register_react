import { useMemo, useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Select } from '../../../components/common/Select';
import { TextArea } from '../../../components/common/TextArea';
import { LEAVE_TYPES } from '../../../config/appConstants';
import { leaveApi } from '../../../api/leaveApi';
import { useToast } from '../../../hooks/useToast';

import { DateCalendar } from '../../../components/common/DateCalendar';
import { CertificatePicker } from './CertificatePicker';
import { leaveDays } from '../../../utils/calendar';
import { formatSydneyDate } from '../../../utils/dateTime';

export function LeaveRequestForm({ onCreated, onCancel }) {
  const { showToast } = useToast();
  const [leaveType, setLeaveType] = useState('annual_leave');
  const [otherLeaveType, setOtherLeaveType] = useState('');
  const [mode, setMode] = useState('single');
  const [selection, setSelection] = useState([]);
  const [reason, setReason] = useState('');
  const [certificate, setCertificate] = useState(null);
  const [busy, setBusy] = useState(false);
  const dates = useMemo(() => leaveDays(mode, selection), [mode, selection]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (dates.length > 366) {
      showToast('Select up to 366 days.', { type: 'error' });
      return;
    }
    if (!dates.length) {
      showToast('Select the leave dates first.', { type: 'error' });
      return;
    }
    setBusy(true);
    try {
      let request = await leaveApi.create({
        leave_type: leaveType,
        ...(leaveType === 'others' && otherLeaveType.trim()
          ? { other_leave_type: otherLeaveType.trim() }
          : {}),
        dates,
        ...(reason.trim() ? { reason: reason.trim() } : {}),
      });
      if (certificate && leaveType === 'sick_leave') {
        try {
          const result = await leaveApi.uploadCertificate(request.id, certificate);
          request = { ...request, certificate_status: result.certificate_status };
        } catch (error) {
          showToast('Leave submitted. Upload the certificate from My Leave. ' + error.message, {
            type: 'error',
          });
          onCreated?.(request);
          return;
        }
      }
      showToast('Leave request submitted successfully.', { type: 'success' });
      setSelection([]);
      setReason('');
      setCertificate(null);
      setOtherLeaveType('');
      onCreated?.(request);
    } catch (error) {
      showToast(error.message, { type: 'error', title: 'Leave request failed' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="leave-form form-stack" onSubmit={submit} aria-busy={busy}>
      <div className="leave-selection">
        <div className="leave-calendar">
          <div className="dc-modes" role="group" aria-label="Date selection">
            {Object.entries({ single: 'Single', range: 'Range', multiple: 'Multiple' }).map(
              ([key, label]) => (
                <button
                  key={key}
                  type="button"
                  disabled={busy}
                  aria-pressed={mode === key}
                  onClick={() => {
                    if (mode !== key) {
                      setMode(key);
                      setSelection([]);
                    }
                  }}
                >
                  {label}
                </button>
              ),
            )}
          </div>
          <DateCalendar mode={mode} value={selection} onChange={setSelection} workdays disabled={busy} />
        </div>
        <div className="leave-fields">
          <Select
            label="Leave type"
            disabled={busy}
            value={leaveType}
            onChange={(e) => {
              setLeaveType(e.target.value);
              setCertificate(null);
            }}
            options={LEAVE_TYPES.map(({ value, label }) => ({ value, label }))}
          />
          {leaveType === 'others' && (
            <Input
              label="Other leave type"
              disabled={busy}
              value={otherLeaveType}
              onChange={(e) => setOtherLeaveType(e.target.value)}
              required
              minLength={2}
              maxLength={150}
              placeholder="Describe leave type"
            />
          )}
          <div className="dc-summary" aria-live="polite">
            <strong>
              {dates.length > 366
                ? 'Select up to 366 days'
                : dates.length
                  ? dates.length + ' leave day' + (dates.length === 1 ? '' : 's')
                  : mode === 'range' && selection.length
                    ? 'Select an end date'
                    : mode === 'range'
                      ? 'Select a start date'
                      : mode === 'multiple'
                        ? 'Select one or more dates'
                        : 'Select a date'}
            </strong>
            {selection.length > 0 && (
              <span>
                {selection.map((d) => formatSydneyDate(d)).join(mode === 'range' ? ' – ' : ' · ')}
              </span>
            )}
            <small>Weekends are excluded.</small>
          </div>
          <TextArea
            label="Reason"
            disabled={busy}
            rows="3"
            maxLength={2000}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Optional reason or notes"
          />
          {leaveType === 'sick_leave' && (
            <CertificatePicker optional file={certificate} onChange={setCertificate} busy={busy} />
          )}
        </div>
      </div>
      <div className="form-actions leave-form__actions">
        {onCancel && (
          <Button variant="ghost" disabled={busy} onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={!dates.length || dates.length > 366} loading={busy} icon={Send}>
          Submit leave request
        </Button>
      </div>
    </form>
  );
}
