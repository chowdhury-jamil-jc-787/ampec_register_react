import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { AnimatedBackground } from '../../../components/animation/AnimatedBackground';
import { AppLogo } from '../../../components/common/AppLogo';
import { useAuth } from '../../../hooks/useAuth';

export default function SplashPage() {
  const { status, homePath } = useAuth();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (status === 'initialising') return undefined;
    const timer = window.setTimeout(() => {
      navigate(status === 'authenticated' ? homePath : '/login', { replace: true });
    }, 650);
    return () => window.clearTimeout(timer);
  }, [status, homePath, navigate]);

  return (
    <main className="splash-page">
      <AnimatedBackground />
      <motion.div
        className="splash-page__logo"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.88, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
      >
        <AppLogo animated={false} />
        <span className="splash-page__orbit splash-page__orbit--1"><i /></span>
        <span className="splash-page__orbit splash-page__orbit--2"><i /></span>
      </motion.div>
      <motion.h1 initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduceMotion ? 0 : 0.12 }}>AMPEC Register</motion.h1>
      <motion.p initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduceMotion ? 0 : 0.2 }}>Fast, secure workforce operations.</motion.p>
      <div className="loading-screen__dots"><i /><i /><i /></div>
    </main>
  );
}
