import { createPortal } from 'react-dom';
import { AnimatedBackground } from '../animation/AnimatedBackground';
import { BrandLoader } from './BrandLoader';

/** A body portal keeps the loading mark centered even inside animated page containers. */
export function LoadingScreen({ label = 'Preparing your workspace' }) {
  const content = <div className="brand-loading-screen">
    <AnimatedBackground />
    <BrandLoader label={label} />
  </div>;
  return typeof document === 'undefined' ? content : createPortal(content, document.body);
}
