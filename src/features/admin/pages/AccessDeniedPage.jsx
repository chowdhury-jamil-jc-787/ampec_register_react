import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { PageTransition } from '../../../components/animation/PageTransition';
import { PageHeader } from '../../../components/common/PageHeader';
import { useAuth } from '../../../hooks/useAuth';

export default function AccessDeniedPage() {
  const { homePath, refreshUser } = useAuth();
  return (
    <PageTransition className="page">
      <PageHeader eyebrow="Access restricted" title="Permission required" subtitle="Your account does not currently have access to this page." />
      <div className="permission-error">
        <ShieldAlert size={32} />
        <p>Ask an administrator to update your role permissions if you need access. Permissions are checked by the server.</p>
        <div className="permission-actions">
          <Link className="button button--soft button--md" to={homePath || '/employee/profile'}><ArrowLeft size={17}/>Return to workspace</Link>
          <button className="button button--primary button--md" onClick={() => refreshUser().catch(() => {})}>Refresh access</button>
        </div>
      </div>
    </PageTransition>
  );
}
