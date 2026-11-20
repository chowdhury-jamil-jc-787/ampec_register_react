import { useReducedMotionPreference as useReducedMotion } from '../../../hooks/useMotionPreferences';
import { motion } from 'motion/react';
import {
  BadgeCheck,
  Clock3,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from 'lucide-react';
import { AppIcon } from '../../../components/common/AppIcon';
import { AppLogo } from '../../../components/common/AppLogo';

const FEATURES = [
  { icon: Clock3, label: 'Attendance', copy: 'Fast clocking and live workforce visibility' },
  { icon: BadgeCheck, label: 'Visitors', copy: 'Professional guest registration and tracking' },
  { icon: UsersRound, label: 'Workforce', copy: 'Users, shifts, leave and approvals in one place' },
];

export function AuthBrandPanel() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.aside
      className="auth-brand-panel"
      initial={reduceMotion ? false : { opacity: 0, x: -18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="auth-brand-panel__media" aria-hidden="true" />
      <div className="auth-brand-panel__veil" aria-hidden="true" />
      <div className="auth-brand-panel__glow auth-brand-panel__glow--one" aria-hidden="true" />
      <div className="auth-brand-panel__glow auth-brand-panel__glow--two" aria-hidden="true" />

      <div className="auth-brand-panel__content">
        <div className="auth-brand-panel__brand-row">
          <AppLogo animated={false} />
          <span className="auth-brand-panel__secure"><ShieldCheck size={14} /> Secure</span>
        </div>

        <div className="auth-brand-panel__hero">
          <span className="auth-brand-panel__eyebrow"><Sparkles size={14} /> Workforce intelligence</span>
          <h1>One polished workspace for time, people and visitors.</h1>
          <p>
            AMPEC Register brings attendance, guest monitoring, leave and workforce scheduling into a fast professional experience.
          </p>
        </div>

        <div className="auth-brand-panel__features">
          {FEATURES.map(({ icon: Icon, label, copy }, index) => (
            <motion.div
              className="auth-brand-feature"
              key={label}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.32, delay: reduceMotion ? 0 : 0.12 + index * 0.06 }}
            >
              <span className="auth-brand-feature__icon"><Icon size={18} /></span>
              <div><strong>{label}</strong><span>{copy}</span></div>
            </motion.div>
          ))}
        </div>

        <div className="auth-brand-panel__foot">
          <span className="auth-brand-panel__app-icon"><AppIcon size="sm" animated={false} /></span>
          <div><strong>AMPEC Register</strong><span>Time & Guest Monitoring System</span></div>
          <i className="auth-brand-panel__signal" aria-hidden="true" />
        </div>
      </div>
    </motion.aside>
  );
}
