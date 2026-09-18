import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function CursorGlow() {
  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const sx = useSpring(x, { stiffness: 120, damping: 22, mass: 0.7 });
  const sy = useSpring(y, { stiffness: 120, damping: 22, mass: 0.7 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(pointer:fine)').matches) return undefined;
    const move = (event) => {
      x.set(event.clientX - 160);
      y.set(event.clientY - 160);
      setVisible(true);
    };
    const leave = () => setVisible(false);
    window.addEventListener('pointermove', move);
    document.documentElement.addEventListener('mouseleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('mouseleave', leave);
    };
  }, [x, y]);

  return <motion.div className="cursor-glow" style={{ x: sx, y: sy, opacity: visible ? 1 : 0 }} aria-hidden="true" />;
}
