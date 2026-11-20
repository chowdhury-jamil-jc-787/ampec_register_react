import { BrandLoader } from '../../../components/common/BrandLoader';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Clock3, LocateFixed, LogIn, LogOut, UserRound } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { guestApi } from '../../../api/guestApi';
import { AnimatedBackground } from '../../../components/animation/AnimatedBackground';
import { MotionCard } from '../../../components/animation/MotionCard';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { InfoRow } from '../../../components/common/InfoRow';
import { PageHeader } from '../../../components/common/PageHeader';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { getCurrentLocation } from '../../../hooks/useGeolocation';
import { useSydneyClock } from '../../../hooks/useSydneyClock';
import { useToast } from '../../../hooks/useToast';
import { guestTokenStorage } from '../../../storage/guestTokenStorage';
import { formatSydneyDateTime } from '../../../utils/dateTime';
import { formatMetres, safeText } from '../../../utils/formatters';

export default function GuestVisitPage() {
  const navigate = useNavigate();
  const routeLocation = useLocation();
  const { showToast } = useToast();
  const { time, date } = useSydneyClock();
  const [guest, setGuest] = useState(routeLocation.state?.guest || null);
  const [loading, setLoading] = useState(!guest);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async (notify = false) => {
    try {
      const data = await guestApi.me();
      setGuest(data);
      if (notify) showToast('Guest visit refreshed.', { type: 'success' });
    } catch (error) {
      if (error.status === 401) {
        guestTokenStorage.clear();
        navigate('/login', { replace: true });
        return;
      }
      showToast(error.message, { type: 'error' });
    } finally { setLoading(false); }
  }, [showToast, navigate]);

  useEffect(() => {
    if (!guestTokenStorage.hasToken()) { navigate('/login', { replace: true }); return; }
    refresh(false);
  }, [refresh, navigate]);

  const action = useMemo(() => guest?.status === 'registered' ? 'check-in' : guest?.status === 'checked_in' ? 'check-out' : null, [guest]);

  async function performAction() {
    if (!action) return;
    setBusy(true);
    try {
      const location = await getCurrentLocation();
      const response = action === 'check-in' ? await guestApi.checkIn(location) : await guestApi.checkOut(location);
      setGuest(response.guest);
      showToast(response.message || `Guest ${action} successful.`, { type: 'success' });
    } catch (error) { showToast(error.message, { type: 'error', title: 'Location check failed' }); }
    finally { setBusy(false); }
  }

  function leave() {
    guestTokenStorage.clear();
    navigate('/login', { replace: true });
  }

  if (loading) return <main className="guest-register-page"><AnimatedBackground /><BrandLoader label="Restoring guest visit..." /></main>;

  return (
    <PageTransition className="guest-visit-page page">
      <AnimatedBackground subtle />
      <PageHeader eyebrow="Visitor session" title="Guest Visit" subtitle={date} actions={<div className="sydney-clock"><strong>{time}</strong></div>} />
      <MotionCard className="guest-visit-hero">
        <div className="guest-visit-hero__top"><div><span className="eyebrow">Guest #{guest?.id}</span><h2>{safeText(guest?.full_name, 'Guest')}</h2><p>{safeText(guest?.company_name, 'Independent visitor')}</p></div><StatusBadge status={guest?.status}>{guest?.status}</StatusBadge></div>
        <div className="profile-info-grid">
          <InfoRow icon={UserRound} label="Host" value={guest?.host_name} />
          <InfoRow icon={Building2} label="Company" value={guest?.company_name || '—'} />
          <InfoRow icon={LogIn} label="Check In" value={formatSydneyDateTime(guest?.check_in_at)} />
          <InfoRow icon={LogOut} label="Check Out" value={formatSydneyDateTime(guest?.check_out_at)} />
          <InfoRow icon={LocateFixed} label="Location distance" value={formatMetres(guest?.check_out_distance ?? guest?.check_in_distance)} />
          <InfoRow icon={Clock3} label="Reason" value={guest?.reason} />
        </div>
        {action && <Button loading={busy} icon={action === 'check-in' ? LogIn : LogOut} onClick={performAction}>{action === 'check-in' ? 'Check In with GPS' : 'Check Out with GPS'}</Button>}
        {!action && <div className="completed-banner">This guest visit is complete.</div>}
      </MotionCard>
      <div className="guest-actions"><Button variant="ghost" onClick={leave}>Return to Login</Button></div>
    </PageTransition>
  );
}
