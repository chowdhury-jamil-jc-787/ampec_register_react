import { RefreshCw, LogOut, WifiOff } from 'lucide-react';
import { AnimatedBackground } from '../animation/AnimatedBackground';
import { AppLogo } from './AppLogo';
import { Button } from './Button';
import { useAuth } from '../../hooks/useAuth';
export function SessionRecovery() {
  const { sessionError, restore, logout } = useAuth();
  return <main className="session-recovery">
    <AnimatedBackground />
    <section className="session-recovery__card">
      <AppLogo compact animated={false} />
      <WifiOff size={28} aria-hidden="true" />
      <h1>Your saved session is safe</h1>
      <p role="status">{sessionError}</p>
      <p>We have kept your sign-in details. Reconnect and retry to verify your session.</p>
      <div className="form-actions"><Button icon={RefreshCw} onClick={restore}>Retry connection</Button>
        <Button variant="ghost" icon={LogOut} onClick={logout}>Sign out</Button></div>
    </section>
  </main>;
}
