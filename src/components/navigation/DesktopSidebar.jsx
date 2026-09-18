import { NavLink } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { AppLogo } from '../common/AppLogo';

function NavItem({ item }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="sidebar-link__active" aria-hidden="true" />}
          <span className="sidebar-link__icon"><Icon size={18} strokeWidth={1.9} /></span>
          <span className="sidebar-link__label">{item.label}</span>
          {item.badge != null ? <small>{item.badge}</small> : <ChevronRight className="sidebar-link__chevron" size={14} />}
        </>
      )}
    </NavLink>
  );
}

export function DesktopSidebar({ sections, items, footer }) {
  const reduceMotion = useReducedMotion();
  const resolvedSections = sections || [{ label: 'Workspace', items: items || [] }];

  return (
    <motion.aside
      className="sidebar"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.2, 0.8, 0.2, 1] }}
    >
      <div className="sidebar__brand">
        <AppLogo compact />
      </div>

      <div className="sidebar__navigation-area">
        {resolvedSections.map((section) => (
          <section className="sidebar__section" key={section.label || 'navigation'}>
            {section.label && <span className="sidebar__section-label">{section.label}</span>}
            <nav className="sidebar__nav">
              {(section.items || []).map((item) => <NavItem item={item} key={item.to} />)}
            </nav>
          </section>
        ))}
      </div>

      {footer ? <div className="sidebar__footer-slot">{footer}</div> : (
        <div className="sidebar__system-note">
          <span className="sidebar__system-dot" />
          <div><strong>AMPEC Register</strong><span>Secure workspace</span></div>
        </div>
      )}
    </motion.aside>
  );
}
