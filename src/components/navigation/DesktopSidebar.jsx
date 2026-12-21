import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { AppLogo } from '../common/AppLogo';
import { IconButton } from '../common/IconButton';
import { AppIcon } from '../common/AppIcon';

function NavItem({ item, selectedPath, onSelect }) {
  const Icon = item.icon;
  return (
    <NavLink
      end
      to={item.to}
      title={item.label}
      aria-label={item.label}
      onClick={() => onSelect(item.to)}
      className={({ isActive }) => `sidebar-link ${isActive ? 'is-active' : ''}`}
    >
      {({ isActive }) => (
        <>
          {isActive && <span className="sidebar-link__active" aria-hidden="true" />}
          <span className="sidebar-link__icon">
            <Icon size={19} strokeWidth={1.8} />
          </span>
          <span className="sidebar-link__label">{item.label}</span>
          {item.badge != null && <small>{item.badge}</small>}
          {isActive && selectedPath === item.to && (
            <ChevronRight className="sidebar-link__chevron" size={15} aria-hidden="true" />
          )}
        </>
      )}
    </NavLink>
  );
}
export function DesktopSidebar({ sections, items, footer }) {
  const { pathname } = useLocation();
  const operations = useRef(null);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (sections?.some((group) => group.expandable && group.items.some((i) => i.to === pathname)))
      setExpanded(true);
  }, [pathname]);
  const [selectedPath, setSelectedPath] = useState(null);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('ampec-register-sidebar') === 'collapsed';
    } catch {
      return false;
    }
  });
  useEffect(() => {
    document.documentElement.classList.toggle('sidebar-is-collapsed', collapsed);
    try {
      localStorage.setItem('ampec-register-sidebar', collapsed ? 'collapsed' : 'expanded');
    } catch {
      /* Optional preference. */
    }
    return () => document.documentElement.classList.remove('sidebar-is-collapsed');
  }, [collapsed]);
  const groups = (sections || [{ label: 'Workspace', items: items || [] }]).filter(
    (group) => group.items?.length,
  );
  const operationCount = groups.find((group) => group.expandable)?.items.length || 0;
  useEffect(() => {
    if (!operationCount) setExpanded(false);
    else if (expanded) operations.current?.scrollIntoView({ block: 'nearest' });
  }, [expanded, operationCount]);
  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="sidebar__brand-row">
        <div className="sidebar__brand">
          {collapsed ? <AppIcon size="md" /> : <AppLogo compact animated={false} />}
        </div>
      </div>
      <div className="sidebar__navigation-area">
        {groups.map((section) => (
          <section
            ref={section.expandable ? operations : undefined}
            className="sidebar__section"
            key={section.label || 'navigation'}
          >
            {section.expandable ? (
              <div className="sidebar__nav">
                <button
                  type="button"
                  className="sidebar-link ops-expand"
                  aria-label="Operations"
                  aria-expanded={expanded}
                  onClick={() => setExpanded((v) => !v)}
                >
                  <span className="sidebar-link__icon">
                    {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </span>
                  <span className="sidebar-link__label">Operations</span>
                </button>
              </div>
            ) : (
              section.label && <span className="sidebar__section-label">{section.label}</span>
            )}
            {(!section.expandable || expanded) && (
              <nav className="sidebar__nav" aria-label={section.label || 'Workspace'}>
                {(section.items || []).map((item) => (
                  <NavItem
                    item={item}
                    key={item.to}
                    selectedPath={selectedPath}
                    onSelect={setSelectedPath}
                  />
                ))}
              </nav>
            )}
          </section>
        ))}
      </div>
      <div className="sidebar__tools">
        <IconButton
          className="sidebar-collapse"
          label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          tooltipPlacement="top"
          onClick={() => setCollapsed((value) => !value)}
          aria-expanded={!collapsed}
        >
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          <span>{collapsed ? 'Expand' : 'Collapse sidebar'}</span>
        </IconButton>
      </div>
      {footer ? (
        <div className="sidebar__footer-slot">{footer}</div>
      ) : (
        <div className="sidebar__system-note">
          <span className="sidebar__system-dot" />
          <div>
            <strong>AMPEC Register</strong>
            <span>Secure workspace</span>
          </div>
        </div>
      )}
    </aside>
  );
}
