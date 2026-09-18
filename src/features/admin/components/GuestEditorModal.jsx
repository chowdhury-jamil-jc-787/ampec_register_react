import { useEffect, useState } from 'react';
import { adminApi } from '../../../api/adminApi';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { TextArea } from '../../../components/common/TextArea';
import { useToast } from '../../../hooks/useToast';

export function GuestEditorModal({ open, guest, onClose, onSaved }) {
  const { showToast } = useToast();
  const [form, setForm] = useState({ full_name: '', company_name: '', reason: '', host_name: '' });
  const [busy, setBusy] = useState(false);
  useEffect(() => setForm({ full_name: guest?.full_name || '', company_name: guest?.company_name || '', reason: guest?.reason || '', host_name: guest?.host_name || '' }), [guest, open]);
  function set(name, value) { setForm((current) => ({ ...current, [name]: value })); }
  async function save(event) {
    event?.preventDefault();
    if (!guest) return;
    setBusy(true);
    try {
      const result = await adminApi.updateGuest(guest.id, Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim() || null])));
      showToast('Guest details updated.', { type: 'success' }); onSaved?.(result); onClose();
    } catch (error) { showToast(error.message, { type: 'error' }); }
    finally { setBusy(false); }
  }
  return <Modal open={open} onClose={onClose} title="Edit Guest" subtitle="Only descriptive guest fields can be edited. Status, timestamps and GPS are system controlled." footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button loading={busy} onClick={save}>Save</Button></>}>
    <form className="form-stack" onSubmit={save}><Input label="Full name" value={form.full_name} onChange={(e)=>set('full_name',e.target.value)} /><Input label="Company" value={form.company_name} onChange={(e)=>set('company_name',e.target.value)} /><Input label="Host" value={form.host_name} onChange={(e)=>set('host_name',e.target.value)} /><TextArea label="Reason" rows="3" value={form.reason} onChange={(e)=>set('reason',e.target.value)} /></form>
  </Modal>;
}
