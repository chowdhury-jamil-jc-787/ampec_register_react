import { motion, useReducedMotion } from 'motion/react';
import { AppIcon } from '../common/AppIcon';
import { usePageMeta } from '../../hooks/usePageMeta';
import { AccountMenu } from './AccountMenu';
import { ThemeToggle } from '../common/ThemeToggle';

export function AppTopbar({ user, profilePath, onLogout }) {
  const reduceMotion = useReducedMotion();
  const pageMeta = usePageMeta();
  const PageIcon = pageMeta.icon;

  return (
    <motion.header
      className="app-topbar"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="app-topbar__workspace">
        <AppIcon size="md" />
        <div className="app-topbar__route-icon" aria-hidden="true">
          <motion.span
            key={pageMeta.title}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <PageIcon size={19} strokeWidth={1.9} />
          </motion.span>
          <i className="app-topbar__route-flicker" />
        </div>
        <div className="app-topbar__workspace-copy">
          <span>{pageMeta.eyebrow}</span>
          <strong>{pageMeta.title}</strong>
          <small>{pageMeta.description}</small>
        </div>
      </div>

      <div className="app-topbar__actions">
        <ThemeToggle />
        <AccountMenu user={user} profilePath={profilePath} onLogout={onLogout} />
      </div>
    </motion.header>
  );
}
