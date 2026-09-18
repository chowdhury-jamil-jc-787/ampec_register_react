import { useEffect, useState } from 'react';
import { Building2, IdCard, MessageSquareText, UserRound, UsersRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { guestApi } from '../../../api/guestApi';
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
  const draft = guestDraftStorage.load();
  const [form, setForm] = useState({
    full_name: draft.full_name || '',
    company_name: draft.company_name || '',
    reason: draft.reason || '',
    host_name: draft.host_name || '',
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => guestDraftStorage.save(form), 300);
    return () => window.clearTimeout(timer);
  }, [form]);

  function set(name, value) { setForm((current) => ({ ...current, [name]: value })); }

  async function submit(event) {
    event.preventDefault();
    if (!form.full_name.trim() || !form.reason.trim() || !form.host_name.trim()) {
      showToast('Full name, reason and host name are required.', { type: 'error' });
      return;
    }
    setBusy(true);
    try {
      const response = await guestApi.register(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim() || null])));
      const token = response.guest_token;
      if (!token) throw new Error('Guest token was not returned by the server.');
      guestTokenStorage.save(token);
      guestDraftStorage.clear();
      showToast(response.message || 'Guest registration created.', { type: 'success' });
      navigate('/guest/visit', { replace: true, state: { guest: response.guest } });
    } catch (error) {
      showToast(error.message, { type: 'error', title: 'Registration failed' });
    } finally { setBusy(false); }
  }

  return (
    <main className="guest-register-page">
      <motion.section className="guest-form-card" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }}>
        <div className="guest-form-card__brand"><AppLogo compact /><div><span className="eyebrow"><IdCard size={14} /> Visitor access</span><h1>Guest Registration</h1><p>Tell us who you are visiting before checking in.</p></div></div>
        <form className="form-stack" onSubmit={submit}>
          <Input label="Full name" icon={UserRound} value={form.full_name} onChange={(e) => set('full_name', e.target.value)} placeholder="Your full name" />
          <Input label="Company name" icon={Building2} value={form.company_name} onChange={(e) => set('company_name', e.target.value)} placeholder="Optional company" />
          <TextArea label="Reason for visit" rows="3" value={form.reason} onChange={(e) => set('reason', e.target.value)} placeholder="Meeting, delivery, service visit…" />
          <Input label="Host name" icon={UsersRound} value={form.host_name} onChange={(e) => set('host_name', e.target.value)} placeholder="AMPEC person you are visiting" />
          <div className="form-inline-note"><MessageSquareText size={15} /> Your draft is saved locally while you complete this form.</div>
          <Button type="submit" loading={busy}>Continue as Guest</Button>
          <Button variant="ghost" onClick={() => navigate('/login')}>Back to Login</Button>
        </form>
      </motion.section>
    </main>
  );
}
