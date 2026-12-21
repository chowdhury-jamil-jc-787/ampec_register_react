import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { Modal } from '../common/Modal';
import { IconButton } from '../common/IconButton';

export function NavigationDrawer({ sections = [] }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  if (!sections.length) return null;
  return (
    <>
      <IconButton
        label="Open navigation"
        className="navigation-toggle"
        onClick={() => setOpen(true)}
        aria-expanded={open}
      >
        <Menu size={19} />
      </IconButton>
      <Modal open={open} onClose={() => setOpen(false)} title="Your workspace" size="sm">
        <nav aria-label="Workspace navigation">
          {sections
            .filter((section) => section.items?.length)
            .map((section) => (
              <section className="navigation-drawer__group" key={section.label}>
                <details open={!section.expandable || section.items.some((i) => i.to === pathname)}>
                  <summary>{section.label}</summary>
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpen(false)}
                        className={({ isActive }) =>
                          `navigation-drawer__link ${isActive ? 'is-active' : ''}`
                        }
                      >
                        <Icon size={19} />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </details>
              </section>
            ))}
        </nav>
      </Modal>
    </>
  );
}
