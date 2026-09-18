import { useEffect, useState } from 'react';
import { BellRing, Globe2, LockKeyhole, LogOut, Moon, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MotionCard } from '../../../components/animation/MotionCard';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { PageHeader } from '../../../components/common/PageHeader';
import { useAuth } from '../../../hooks/useAuth';
import { useTheme } from '../../../hooks/useTheme';

function SettingRow({ icon: Icon, title, subtitle, right }) {
  return <div className="setting-row"><span className="setting-row__icon"><Icon size={19} /></span><div><strong>{title}</strong><span>{subtitle}</span></div>{right}</div>;
}

export default function SettingsPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const [motionEnabled, setMotionEnabled] = useState(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [notifications, setNotifications] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('motion-off', !motionEnabled);
    return () => document.documentElement.classList.remove('motion-off');
  }, [motionEnabled]);

  async function signOut() { await logout(); navigate('/login', { replace: true }); }

  return (
    <PageTransition className="page">
      <PageHeader eyebrow="Preferences" title="Settings" subtitle="Browser preferences for this device." />
      <MotionCard className="settings-card">
        <SettingRow icon={Globe2} title="Business timezone" subtitle="Australia/Sydney (backend business date authority)" right={<span className="setting-value">Sydney</span>} />
        <SettingRow icon={BellRing} title="App notifications" subtitle="Show in-app success and error notifications" right={<button type="button" className={`switch ${notifications ? 'is-on' : ''}`} onClick={() => setNotifications((v) => !v)}><span /></button>} />
        <SettingRow icon={Moon} title="Appearance" subtitle={`Current theme: ${theme === 'dark' ? 'Dark' : 'Light'}`} right={<button type="button" className={`switch ${theme === 'dark' ? 'is-on' : ''}`} onClick={toggleTheme}><span /></button>} />
        <SettingRow icon={Moon} title="Motion effects" subtitle="Page transitions, hover feedback and interface motion" right={<button type="button" className={`switch ${motionEnabled ? 'is-on' : ''}`} onClick={() => setMotionEnabled((v) => !v)}><span /></button>} />
        <SettingRow icon={ShieldCheck} title="Security" subtitle="Access and refresh tokens are kept in browser storage based on Remember Me." right={<LockKeyhole size={18} />} />
      </MotionCard>
      <MotionCard className="danger-zone" delay={0.12}><div><strong>Sign out of this device</strong><p>Ends the local session and asks the backend to revoke the refresh token.</p></div><Button variant="danger" icon={LogOut} onClick={signOut}>Sign out</Button></MotionCard>
    </PageTransition>
  );
}
