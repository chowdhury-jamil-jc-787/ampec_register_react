import { useState } from 'react';
import { BadgeCheck, BriefcaseBusiness, Building2, KeyRound, Mail, Pencil, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { motion } from 'motion/react';
import { adminApi } from '../../../api/adminApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { MotionCard } from '../../../components/animation/MotionCard';
import { Button } from '../../../components/common/Button';
import { InfoRow } from '../../../components/common/InfoRow';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { PageHeader } from '../../../components/common/PageHeader';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { UserAvatar } from '../../../components/common/UserAvatar';
import { useReducedMotionPreference } from '../../../hooks/useMotionPreferences';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { hasPermission } from '../../../utils/permissions';
import { titleCase } from '../../../utils/formatters';

export default function AdminProfilePage() {
  const reducedMotion = useReducedMotionPreference();
  const { user, refreshUser } = useAuth();
  const canEdit = hasPermission(user, 'users.edit');
  const { showToast } = useToast();
  const [profileOpen, setProfileOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function saveProfile() {
    if (!canEdit) return;
    if (fullName.trim().length < 2) return showToast('Full name must contain at least 2 characters.', { type: 'error' });
    setBusy(true);
    try {
      await adminApi.updateUser(user.id, { full_name: fullName.trim(), email: email.trim() || null });
      await refreshUser();
      setProfileOpen(false);
      showToast('Profile updated.', { type: 'success' });
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally { setBusy(false); }
  }

  async function savePassword() {
    if (!canEdit) return;
    if (password.length < 12) return showToast('Password must contain at least 12 characters.', { type: 'error' });
    setBusy(true);
    try {
      await adminApi.updateUser(user.id, { password });
      setPassword('');
      setPasswordOpen(false);
      showToast('Password changed.', { type: 'success' });
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally { setBusy(false); }
  }

  return (
    <PageTransition className="page profile-page admin-profile-page">
      <PageHeader eyebrow="Account" title="Profile" subtitle="Identity, access and account security" />

      <MotionCard className="profile-hero" hoverLift={false}>
        <div className="profile-hero__aura" />
        <motion.div className="profile-hero__spark" animate={{ rotate: reducedMotion ? 0 : 360 }} transition={{ duration: reducedMotion ? 0 : 16, repeat: reducedMotion ? 0 : Infinity, ease: 'linear' }}><Sparkles size={20} /></motion.div>
        <UserAvatar name={user?.full_name || user?.username} size="xl" />
        <div className="profile-hero__copy">
          <span className="eyebrow">Authenticated account</span>
          <h2>{user?.full_name || user?.username}</h2>
          <p>@{user?.username}</p>
          <div className="profile-badges">
            <StatusBadge status={user?.role}><ShieldCheck size={13} /> {titleCase(user?.role)}</StatusBadge>
            {user?.department && <span className="soft-badge"><Building2 size={13} />{user.department}</span>}
            {user?.position && <span className="soft-badge"><BriefcaseBusiness size={13} />{user.position}</span>}
          </div>
        </div>
        <div className="profile-hero__actions">
          {canEdit && <Button variant="soft" icon={Pencil} onClick={() => { setFullName(user?.full_name || ''); setEmail(user?.email || ''); setProfileOpen(true); }}>Edit Profile</Button>}
          {canEdit && <Button variant="dark" icon={KeyRound} onClick={() => setPasswordOpen(true)}>Change Password</Button>}
        </div>
      </MotionCard>

      <div className="profile-grid">
        <MotionCard className="content-card">
          <div className="content-card__heading"><div><span className="eyebrow">Account information</span><h2>Identity</h2></div><UserRound size={20} /></div>
          <div className="info-list">
            <InfoRow icon={Mail} label="Email" value={user?.email || 'Not provided'} />
            <InfoRow icon={UserRound} label="Username" value={user?.username} />
            <InfoRow icon={BadgeCheck} label="Employee number" value={user?.employee_no} />
          </div>
        </MotionCard>
        <MotionCard className="content-card">
          <div className="content-card__heading"><div><span className="eyebrow">Access information</span><h2>Permissions</h2></div><ShieldCheck size={20} /></div>
          <div className="info-list">
            <InfoRow icon={ShieldCheck} label="Backend role" value={<StatusBadge status={user?.role}>{titleCase(user?.role)}</StatusBadge>} />
            <InfoRow icon={Building2} label="Department" value={user?.department || 'Not assigned'} />
            <InfoRow icon={BriefcaseBusiness} label="Position" value={user?.position || 'Not assigned'} />
            <InfoRow icon={UserRound} label="Frontend experience" value={titleCase(user?.access_page || 'employee')} />
          </div>
          <p className="card-footnote">Backend authorization is controlled by Role. Access Page only chooses the frontend experience.</p>
        </MotionCard>
      </div>

      <Modal open={canEdit && profileOpen} onClose={() => setProfileOpen(false)} title="Edit Profile" subtitle="Update your display name and email." footer={<><Button variant="ghost" onClick={() => setProfileOpen(false)}>Cancel</Button><Button loading={busy} onClick={saveProfile}>Save Changes</Button></>}>
        <div className="form-stack"><Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} /><Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      </Modal>

      <Modal open={canEdit && passwordOpen} onClose={() => setPasswordOpen(false)} title="Change Password" subtitle="Use at least 12 characters." footer={<><Button variant="ghost" onClick={() => setPasswordOpen(false)}>Cancel</Button><Button loading={busy} onClick={savePassword}>Update Password</Button></>}>
        <Input label="New password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} hint="Minimum 12 characters" autoComplete="new-password" />
      </Modal>
    </PageTransition>
  );
}
