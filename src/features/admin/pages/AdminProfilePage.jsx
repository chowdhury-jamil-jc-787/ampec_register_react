import { KeyRound, Pencil } from 'lucide-react';
import { AccountProfile } from '../../../components/common/AccountProfile';
import { useState } from 'react';
import { adminApi } from '../../../api/adminApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { Modal } from '../../../components/common/Modal';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { hasPermission } from '../../../utils/permissions';

export default function AdminProfilePage() {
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
    if (fullName.trim().length < 2)
      return showToast('Full name must contain at least 2 characters.', { type: 'error' });
    setBusy(true);
    try {
      await adminApi.updateUser(user.id, { full_name: fullName.trim(), email: email.trim() || null });
      await refreshUser();
      setProfileOpen(false);
      showToast('Profile updated.', { type: 'success' });
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally {
      setBusy(false);
    }
  }

  async function savePassword() {
    if (!canEdit) return;
    if (password.length < 12)
      return showToast('Password must contain at least 12 characters.', { type: 'error' });
    setBusy(true);
    try {
      await adminApi.updateUser(user.id, { password });
      setPassword('');
      setPasswordOpen(false);
      showToast('Password changed.', { type: 'success' });
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <PageTransition className="page account-view">
      <AccountProfile user={user}>
        {canEdit && (
          <Button
            variant="soft"
            icon={Pencil}
            onClick={() => {
              setFullName(user?.full_name || '');
              setEmail(user?.email || '');
              setProfileOpen(true);
            }}
          >
            Edit Profile
          </Button>
        )}
        {canEdit && (
          <Button variant="dark" icon={KeyRound} onClick={() => setPasswordOpen(true)}>
            Change Password
          </Button>
        )}
      </AccountProfile>
      <Modal
        open={canEdit && profileOpen}
        onClose={() => setProfileOpen(false)}
        title="Edit Profile"
        subtitle="Update your display name and email."
        footer={
          <>
            <Button variant="ghost" onClick={() => setProfileOpen(false)}>
              Cancel
            </Button>
            <Button loading={busy} onClick={saveProfile}>
              Save Changes
            </Button>
          </>
        }
      >
        <div className="form-stack">
          <Input label="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </Modal>

      <Modal
        open={canEdit && passwordOpen}
        onClose={() => setPasswordOpen(false)}
        title="Change Password"
        subtitle="Use at least 12 characters."
        footer={
          <>
            <Button variant="ghost" onClick={() => setPasswordOpen(false)}>
              Cancel
            </Button>
            <Button loading={busy} onClick={savePassword}>
              Update Password
            </Button>
          </>
        }
      >
        <Input
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          hint="Minimum 12 characters"
          autoComplete="new-password"
        />
      </Modal>
    </PageTransition>
  );
}
