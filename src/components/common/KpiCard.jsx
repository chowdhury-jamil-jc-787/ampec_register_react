import { ArrowUpRight } from 'lucide-react';
import { CountUpNumber } from '../animation/CountUpNumber';
import { MotionCard } from '../animation/MotionCard';

export function KpiCard({ label, value, icon: Icon, tone = 'indigo', note, onClick, delay = 0, loading = false }) {
  return (
    <MotionCard depth className={`kpi-card kpi-card--${tone} ${onClick ? 'is-clickable' : ''}`} onClick={onClick} delay={delay}>
      <div className="kpi-card__top">
        <span className="kpi-card__icon">{Icon && <Icon size={20} />}</span>
        {onClick && <ArrowUpRight size={16} className="kpi-card__arrow" />}
      </div>
      <strong className="kpi-card__value">{loading ? <span className="skeleton-line skeleton-line--kpi" aria-label="Loading count" /> : <CountUpNumber value={value ?? '—'} />}</strong>
      <span className="kpi-card__label">{label}</span>
      {note && <small>{note}</small>}
    </MotionCard>
  );
}
