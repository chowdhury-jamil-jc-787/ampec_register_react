import { Outlet } from 'react-router-dom';
import { AnimatedBackground } from '../components/animation/AnimatedBackground';
import { ThemeToggle } from '../components/common/ThemeToggle';

export function AuthLayout() {
  return (
    <div className="auth-layout">
      <AnimatedBackground />

      <div className="auth-layout__theme-toggle" aria-label="Theme controls">
        <ThemeToggle />
      </div>

      <Outlet />
    </div>
  );
}
