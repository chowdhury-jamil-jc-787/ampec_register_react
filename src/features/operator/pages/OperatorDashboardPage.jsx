import { LogOut, MonitorCog, ShieldCheck, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AnimatedBackground } from '../../../components/animation/AnimatedBackground';
import { MotionCard } from '../../../components/animation/MotionCard';
import { Button } from '../../../components/common/Button';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { UserAvatar } from '../../../components/common/UserAvatar';
import { AppTopbar } from '../../../components/navigation/AppTopbar';
import { useAuth } from '../../../hooks/useAuth';
import { useSydneyClock } from '../../../hooks/useSydneyClock';

export default function OperatorDashboardPage() {
  const { user, logout } = useAuth();
  const { time, date } = useSydneyClock();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <main className="operator-page">
      <AnimatedBackground />
      <AppTopbar user={user} onLogout={handleLogout} />
      <MotionCard className="operator-card" hoverLift={false}>
        <div className="operator-card__ring" />
        <div className="operator-card__icon"><MonitorCog size={35}/></div>
        <span className="eyebrow">Restricted workspace</span>
        <h1>Operator Dashboard</h1>
        <p>This operator workspace keeps the current backend permission boundary and provides only the authorised operational view.</p>
        <div className="operator-profile">
          <UserAvatar name={user?.full_name || user?.username}/>
          <div><strong>{user?.full_name || user?.username}</strong><span><UserRound size={13}/> {user?.employee_no}</span></div>
          <StatusBadge status="operator"><ShieldCheck size={13}/> Operator</StatusBadge>
        </div>
        <div className="operator-time"><span>Sydney business time</span><strong>{time}</strong><small>{date}</small></div>
        <Button variant="dark" icon={LogOut} onClick={handleLogout}>Sign Out</Button>
      </MotionCard>
    </main>
  );
}
