import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SessionRecovery } from '../../../components/common/SessionRecovery';
import { LoadingScreen } from '../../../components/common/LoadingScreen';
import { useAuth } from '../../../hooks/useAuth';

export default function SplashPage() {
  const { status, homePath } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (status === 'authenticated' || status === 'anonymous') {
      navigate(status === 'authenticated' ? homePath : '/login', { replace: true });
    }
  }, [status, homePath, navigate]);
  // No artificial delay: leave the loader as soon as authentication is resolved.
  return status === 'restore-error' ? <SessionRecovery /> : <LoadingScreen />;
}
