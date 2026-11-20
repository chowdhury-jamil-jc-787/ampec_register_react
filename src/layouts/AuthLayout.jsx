import { Outlet } from 'react-router-dom';
import { AnimatedBackground } from '../components/animation/AnimatedBackground';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { AppearanceCustomizer } from '../components/appearance/AppearanceCustomizer';

export function AuthLayout() {
  return (
    <div className="auth-layout">
      <AnimatedBackground />
      <div className="auth-layout__theme-toggle" aria-label="Appearance controls">
        <AppearanceCustomizer /><ThemeToggle />
      </div>
      <Outlet />
    </div>
  );
}
