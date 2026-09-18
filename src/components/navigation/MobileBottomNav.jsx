import { NavLink } from 'react-router-dom';

export function MobileBottomNav({ items, centre }) {
  const visibleItems = items.filter((item) => !item.centre || centre);
  const count = Math.min(Math.max(visibleItems.length, 3), 6);

  return (
    <nav className={`mobile-nav mobile-nav--${count}`} aria-label="Mobile navigation">
      {items.map((item, index) => {
        if (item.centre && centre) {
          return <div className="mobile-nav__centre-slot" key={`centre-${index}`}>{centre}</div>;
        }

        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `mobile-nav__item ${isActive ? 'is-active' : ''}`}
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="mobile-nav__indicator" aria-hidden="true" />}
                <Icon size={19} strokeWidth={1.9} />
                <span>{item.shortLabel || item.label}</span>
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
