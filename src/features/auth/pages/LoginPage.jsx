import { useMemo, useState } from 'react';
import { EyeOff, LockKeyhole, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { AppLogo } from '../../../components/common/AppLogo';
import { Button } from '../../../components/common/Button';
import { Input } from '../../../components/common/Input';
import { rememberStorage } from '../../../storage/rememberStorage';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { useDepthTilt } from '../../../hooks/useDepthTilt';

export default function LoginPage() {
  const remembered = useMemo(() => rememberStorage.load(), []);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const tilt = useDepthTilt({ strength: 2.6 });
  const [username, setUsername] = useState(remembered.username);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(remembered.remember);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const nextErrors = {
      username: username.trim() ? '' : 'Please enter your username.',
      password: password ? '' : 'Please enter your password.',
    };
    setErrors(nextErrors);
    setLoginError('');
    if (nextErrors.username || nextErrors.password) return;
    setBusy(true);
    try {
      const result = await login({ username: username.trim(), password, remember });
      showToast(`Welcome back, ${result.user?.full_name || result.user?.username}.`, {
        type: 'success', title: 'Secure login successful',
      });
      if (remember && !result.persistence?.persistent) showToast('This browser blocked persistent storage. You are signed in for this page only.', { type: 'info', title: 'Remember me unavailable' });
      navigate(result.homePath, { replace: true });
    } catch (error) {
      const message = error.message || 'Unable to sign in. Please try again.';
      setLoginError(message);
      showToast(message, { type: 'error', title: 'Login failed' });
    } finally { setBusy(false); }
  }

  return (
    <main className="reference-login">
      <div className="reference-login__stage">
        <motion.section className="login-glass" aria-label="AMPEC Register login" {...tilt}>
          <span className="surface-depth" aria-hidden="true" />
          <div className="login-glass__edge" aria-hidden="true" />
          <div className="login-glass__logo"><AppLogo animated={false} /></div>
          <h1 className="sr-only">Sign in to AMPEC Register</h1>
          <form className="login-glass__form" onSubmit={submit} noValidate aria-busy={busy}>
            <Input label="Username" name="username" placeholder="Username" className="login-glass__field"
              value={username} onChange={(event) => setUsername(event.target.value)}
              autoComplete="username" autoCapitalize="none" spellCheck={false} error={errors.username}
              disabled={busy} right={<UserRound size={19} strokeWidth={1.7} />} />
            <Input label="Password" name="password" placeholder="Password" className="login-glass__field"
              type={visible ? 'text' : 'password'} value={password}
              onChange={(event) => setPassword(event.target.value)} autoComplete="current-password"
              disabled={busy} error={errors.password} right={(
                <button type="button" className="field-eye" onClick={() => setVisible((value) => !value)}
                  aria-label={visible ? 'Hide password' : 'Show password'} aria-pressed={visible}>
                  {visible ? <EyeOff size={18} strokeWidth={1.7} /> : <LockKeyhole size={18} strokeWidth={1.7} />}
                </button>
              )} />
            <label className="login-glass__remember">
              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} disabled={busy} />
              <span>Remember me</span>
            </label>
            {loginError && <p className="login-glass__error" role="alert">{loginError}</p>}
            <Button type="submit" variant="glass" loading={busy} className="login-glass__submit">{busy ? 'Signing in...' : 'Login'}</Button>
            <Button type="button" variant="glass" className="login-glass__guest" disabled={busy}
              onClick={() => navigate('/guest/register')}>Login as guest</Button>
          </form>
        </motion.section>
      </div>
      <footer className="reference-login__footer">&copy; 2026 Ampec Technologies. All rights reserved.</footer>
    </main>
  );
}
