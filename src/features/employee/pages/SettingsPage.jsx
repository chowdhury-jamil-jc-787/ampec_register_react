import { BellRing, Globe2, LockKeyhole, LogOut, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppearance } from '../../../context/AppearanceContext';
import { AppearanceControls } from '../../../components/appearance/AppearanceControls';
import { MotionCard } from '../../../components/animation/MotionCard';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { useAuth } from '../../../hooks/useAuth';

function SettingRow({ icon: Icon, title, subtitle, right }) {
  return <div className="setting-row"><span className="setting-row__icon"><Icon size={19} /></span><div><strong>{title}</strong><span>{subtitle}</span></div>{right}</div>;
}
export default function SettingsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { preferences, updatePreference } = useAppearance();
  async function signOut() { await logout(); navigate('/login', { replace: true }); }
  return <PageTransition className="page settings-workspace">
    <div className="settings-layout">
      <MotionCard className="settings-appearance" hoverLift={false}>
        <div className="settings-section-heading"><h1>Make it yours</h1><p>Appearance and motion preferences for this browser.</p></div>
        <AppearanceControls />
      </MotionCard>
      <div className="settings-details">
        <MotionCard className="settings-card" hoverLift={false}>
          <h2>Workspace preferences</h2>
          <SettingRow icon={Globe2} title="Business timezone" subtitle="Attendance dates are managed by the backend." right={<span className="setting-value">Sydney</span>} />
          <SettingRow icon={BellRing} title="Optional notifications" subtitle="Success and information messages. Errors always remain visible." right={
            <button type="button" className={`switch ${preferences.notifications ? 'is-on' : ''}`} role="switch" aria-label="Optional notifications" aria-checked={preferences.notifications}
              onClick={() => updatePreference('notifications', !preferences.notifications)}><span /></button>} />
          <SettingRow icon={ShieldCheck} title="Secure session" subtitle="Remember me controls whether your login persists on this browser." right={<LockKeyhole size={18} />} />
        </MotionCard>
        <MotionCard className="danger-zone" hoverLift={false}><div><strong>Sign out of this device</strong><p>End your current session securely.</p></div><Button variant="danger" icon={LogOut} onClick={signOut}>Sign out</Button></MotionCard>
      </div>
    </div>
  </PageTransition>;
}
