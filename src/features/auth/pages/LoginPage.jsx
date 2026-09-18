import { useMemo, useState } from 'react';
import { Eye, EyeOff, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { AppLogo } from '../../../components/common/AppLogo';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { rememberStorage } from '../../../storage/rememberStorage';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { AuthBrandPanel } from '../components/AuthBrandPanel';

export default function LoginPage() {
  const remembered = useMemo(() => rememberStorage.load(), []);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const [username, setUsername] = useState(remembered.username);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(remembered.remember);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {
      username: username.trim() ? '' : 'Please enter your username.',
      password: password ? '' : 'Please enter your password.',
    };
    setErrors(nextErrors);
    if (nextErrors.username || nextErrors.password) return;

    setBusy(true);
    try {
      const result = await login({ username: username.trim(), password, remember });
      showToast(`Welcome back, ${result.user?.full_name || result.user?.username}.`, {
        type: 'success',
        title: 'Secure login successful',
      });
      navigate(result.homePath, { replace: true });
    } catch (error) {
      showToast(error.message, { type: 'error', title: 'Login failed' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="login-page login-page--professional">
      <section className="login-shell">
        <AuthBrandPanel />

        <motion.div
          className="login-panel"
          initial={reduceMotion ? false : { opacity: 0, x: 18, scale: 0.99 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="login-panel__topline">
            <div className="login-logo-wrap"><AppLogo /></div>
            <span className="login-panel__security"><ShieldCheck size={14} /> Protected workspace</span>
          </div>

          <div className="login-card__heading login-panel__heading">
            <span className="eyebrow">AMPEC Register</span>
            <h2>Welcome back</h2>
            <p>Enter your account details to continue to your workspace.</p>
          </div>

          <form className="login-form" onSubmit={submit}>
            <Input
              label="Username"
              icon={UserRound}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              error={errors.username}
            />
            <Input
              label="Password"
              icon={LockKeyhole}
              type={visible ? 'text' : 'password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              error={errors.password}
              right={(
                <button
                  type="button"
                  className="field-eye"
                  onClick={() => setVisible((value) => !value)}
                  aria-label="Toggle password visibility"
                >
                  {visible ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              )}
            />

            <div className="login-panel__form-row">
              <label className="remember-row">
                <button
                  type="button"
                  className={`checkbox ${remember ? 'is-checked' : ''}`}
                  onClick={() => setRemember((value) => !value)}
                  aria-pressed={remember}
                >
                  <span>✓</span>
                </button>
                <span>Remember me</span>
              </label>
              <span className="login-panel__hint">Secure access</span>
            </div>

            <Button type="submit" loading={busy}>Sign in</Button>
            <div className="login-divider"><span>Visitor access</span></div>
            <Button type="button" variant="glass" onClick={() => navigate('/guest/register')}>Guest registration</Button>
          </form>

          <p className="login-panel__copyright">© 2026 AMPEC Technologies. All rights reserved.</p>
        </motion.div>
      </section>
    </main>
  );
}
