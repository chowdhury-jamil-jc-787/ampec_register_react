import { AccountProfile } from '../../../components/common/AccountProfile';
import { PageTransition } from '../../../components/animation/PageTransition';
import { useAuth } from '../../../hooks/useAuth';

export default function ProfilePage() {
  const { user } = useAuth();
  return (
    <PageTransition className="page account-view">
      <AccountProfile user={user} />
    </PageTransition>
  );
}
