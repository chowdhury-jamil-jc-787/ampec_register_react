import { useRef, useState } from 'react';
import { Building2, IdCard, MessageSquareText, RotateCcw, UserRound, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { guestApi } from '../../../api/guestApi';
import { MotionCard } from '../../../components/animation/MotionCard';
import { AppLogo } from '../../../components/common/AppLogo';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { TextArea } from '../../../components/common/TextArea';
import { guestDraftStorage } from '../../../storage/guestDraftStorage';
import { guestTokenStorage } from '../../../storage/guestTokenStorage';
import { useToast } from '../../../hooks/useToast';
export default function GuestRegistrationPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState(() => guestDraftStorage.load());
  const formRef = useRef(form);
  const submitting = useRef(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(true);
  const [errors, setErrors] = useState({});
  function set(name, value) {
    const next = { ...formRef.current, [name]: value };
    formRef.current = next; setForm(next);
    // Save synchronously: navigating/reloading immediately after typing loses no keystrokes.
    setSaved(guestDraftStorage.save(next));
    setErrors((current) => ({ ...current, [name]: '' }));
  }
  function clearDetails() {
    guestDraftStorage.clear();
    const next = guestDraftStorage.load(); formRef.current = next; setForm(next); setErrors({});
    showToast('Saved visitor details cleared from this tab.', { type: 'success' });
  }
  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const nextErrors = {};
    for (const key of ['full_name', 'reason', 'host_name']) if (!form[key].trim()) nextErrors[key] = 'This field is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      showToast('Full name, reason and host name are required.', { type: 'error' }); return;
    }
    submitting.current = true; setBusy(true);
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim() || null]));
      const response = await guestApi.register(payload);
      if (!response.guest_token) throw new Error('Guest token was not returned by the server.');
      guestTokenStorage.save(response.guest_token);
      // Keep the form in this tab after registration, including the last visit's details.
      guestDraftStorage.save(form);
      showToast(response.message || 'Guest registration created.', { type: 'success' });
      navigate('/guest/visit', { replace: true, state: { guest: response.guest } });
    } catch (error) { showToast(error.message, { type: 'error', title: 'Registration failed' }); }
    finally { submitting.current = false; setBusy(false); }
  }
  return <main className="guest-register-page">
    <MotionCard as="section" className="guest-form-card" hoverLift={false} depth>
      <div className="guest-form-card__brand"><AppLogo compact /><div><span className="eyebrow"><IdCard size={14} /> Visitor access</span>
        <h1>Guest Registration</h1><p>Tell us who you are visiting before checking in.</p></div></div>
      <form className="form-stack" onSubmit={submit} noValidate aria-busy={busy}>
        <Input label="Full name" name="full_name" autoComplete="name" icon={UserRound} value={form.full_name}
          onChange={(e) => set('full_name', e.target.value)} placeholder="Your full name" disabled={busy} error={errors.full_name} required />
        <Input label="Company name" name="company_name" autoComplete="organization" icon={Building2} value={form.company_name}
          onChange={(e) => set('company_name', e.target.value)} placeholder="Optional company" disabled={busy} />
        <TextArea label="Reason for visit" name="reason" rows={3} value={form.reason} onChange={(e) => set('reason', e.target.value)}
          placeholder="Meeting, delivery, service visit..." disabled={busy} error={errors.reason} required />
        <Input label="Host name" name="host_name" autoComplete="off" icon={UsersRound} value={form.host_name}
          onChange={(e) => set('host_name', e.target.value)} placeholder="AMPEC person you are visiting" disabled={busy} error={errors.host_name} required />
        <div className="guest-draft-note">
          <div className="form-inline-note" role="status"><MessageSquareText size={16} /><span>{saved
            ? 'Details are remembered in this tab, even after registration. Clear them when changing visitors.'
            : 'This browser has blocked session storage. Details remain available only until this page is closed.'}</span></div>
          <Button variant="ghost" size="sm" icon={RotateCcw} onClick={clearDetails} disabled={busy || !Object.values(form).some(Boolean)}>Clear saved details</Button>
        </div>
        <div className="guest-form-actions"><Button type="submit" loading={busy}>Continue as Guest</Button>
          {guestTokenStorage.hasToken() && <Button variant="soft" disabled={busy} onClick={() => navigate('/guest/visit')}>Resume current visit</Button>}
          <Button variant="ghost" disabled={busy} onClick={() => navigate('/login')}>Back to Login</Button></div>
      </form>
    </MotionCard>
  </main>;
}
