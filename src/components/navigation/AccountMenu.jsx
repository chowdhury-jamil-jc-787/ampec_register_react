import { useReducedMotionPreference as useReducedMotion } from '../../hooks/useMotionPreferences';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, LogOut, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UserAvatar } from '../common/UserAvatar';

export function AccountMenu({ user, profilePath, onLogout }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const displayName = user?.full_name || user?.username || 'AMPEC User';
  const roleLabel = user?.position || user?.role || 'User';

  useEffect(() => {
    if (!open) return undefined;

    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }

    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function openProfile() {
    setOpen(false);
    if (profilePath) navigate(profilePath);
  }

  async function signOut() {
    setOpen(false);
    await onLogout?.();
  }

  return (
    <div className="account-menu" ref={rootRef}>
      <button
        type="button"
        className={`account-menu__trigger ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
      >
        <UserAvatar name={displayName} size="sm" animated={false} />
        <span className="account-menu__identity">
          <strong>{displayName}</strong>
          <small>{roleLabel}</small>
        </span>
        <ChevronDown className="account-menu__chevron" size={16} strokeWidth={2} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="account-menu__popover"
            role="menu"
            initial={reduceMotion ? false : { opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="account-menu__header">
              <UserAvatar name={displayName} size="md" animated={false} />
              <div>
                <strong>{displayName}</strong>
                <span>{user?.email || roleLabel}</span>
              </div>
            </div>

            <div className="account-menu__divider" />

            {profilePath && (
              <button type="button" role="menuitem" className="account-menu__item" onClick={openProfile}>
                <span className="account-menu__item-icon"><UserRound size={17} /></span>
                <span>
                  <strong>Profile</strong>
                  <small>Account and personal details</small>
                </span>
              </button>
            )}

            <button type="button" role="menuitem" className="account-menu__item account-menu__item--danger" onClick={signOut}>
              <span className="account-menu__item-icon"><LogOut size={17} /></span>
              <span>
                <strong>Sign out</strong>
                <small>End this secure session</small>
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
