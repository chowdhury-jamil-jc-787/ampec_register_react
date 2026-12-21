import { InboxBell } from '../../features/operator/pages/NotificationsPage';
import { NavigationDrawer } from './NavigationDrawer';
import { usePageMeta } from '../../hooks/usePageMeta';
import { AccountMenu } from './AccountMenu';
import { ThemeToggle } from '../common/ThemeToggle';
import { AppearanceCustomizer } from '../appearance/AppearanceCustomizer';

export function AppTopbar({ user, profilePath, onLogout, navigation = [] }) {
  const pageMeta = usePageMeta();
  const PageIcon = pageMeta.icon;
  return (
    <header className="app-topbar">
      <div className="app-topbar__workspace">
        <NavigationDrawer sections={navigation} />
        <span className="app-topbar__route-icon" aria-hidden="true">
          <PageIcon size={19} strokeWidth={1.8} />
        </span>
        <div className="app-topbar__workspace-copy">
          <span>{pageMeta.eyebrow}</span>
          <strong>{pageMeta.title}</strong>
        </div>
      </div>
      <div className="app-topbar__actions">
        {user?.role === 'operator' && <InboxBell />}
        <AppearanceCustomizer />
        <ThemeToggle />
        <span className="topbar-divider" aria-hidden="true" />
        <AccountMenu user={user} profilePath={profilePath} onLogout={onLogout} />
      </div>
    </header>
  );
}
