import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

export function MobileBottomNav({ items, centre }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const menuRef = useRef(null);
  const location = useLocation();
  const active = items.filter((item) => !item.centre || centre);
  const showMore = active.length > 6;
  const first = showMore ? active.slice(0, 5) : active;
  const extra = showMore ? active.slice(5) : [];
  const count = Math.min(Math.max(first.length + (showMore ? 1 : 0), 3), 6);

  useEffect(() => { setMoreOpen(false); }, [location.pathname]);
  useEffect(() => {
    if (!moreOpen) return undefined;
    function onOutside(event) {
      if (!menuRef.current?.contains(event.target)) setMoreOpen(false);
    }
    function onKey(event) { if (event.key === 'Escape') setMoreOpen(false); }
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [moreOpen]);

  return (
    <nav className={`mobile-nav mobile-nav--${count}`} aria-label="Mobile navigation">
      {first.map((item, index) => {
        if (item.centre && centre) {
          return <div className="mobile-nav__centre-slot" key={`centre-${index}`}>{centre}</div>;
        }
        const Icon = item.icon;
        return (
          <NavLink end key={item.to} to={item.to} className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}>
            {({ isActive }) => <>
              {isActive && <span className="mobile-nav__indicator" aria-hidden="true" />}
              <Icon size={19} strokeWidth={1.9} />
              <span>{item.shortLabel || item.label}</span>
            </>}
          </NavLink>
        );
      })}
      {showMore && <div className="mobile-nav__more-wrap" ref={menuRef}>
        <button type="button" aria-label="More navigation" aria-haspopup="menu" aria-expanded={moreOpen} className={`mobile-nav__item mobile-nav__more-toggle ${moreOpen || extra.some((item) => location.pathname.startsWith(item.to)) ? 'is-active' : ''}`} onClick={() => setMoreOpen((current) => !current)}>
          <MoreHorizontal size={19} strokeWidth={1.9} /><span>More</span>
        </button>
        {moreOpen && <div className="mobile-nav__more-menu" role="menu">
          {extra.map((item) => {
            const Icon = item.icon;
            return <NavLink end key={item.to} to={item.to} role="menuitem" className={({ isActive }) => `mobile-nav__more-link ${isActive ? 'is-active' : ''}`} onClick={() => setMoreOpen(false)}><Icon size={17}/><span>{item.label}</span></NavLink>;
          })}
        </div>}
      </div>}
    </nav>
  );
}
