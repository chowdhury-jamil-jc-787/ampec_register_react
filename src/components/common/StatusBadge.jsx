import { titleCase } from '../../utils/formatters';

export function StatusBadge({ status = '', children }) {
  const clean = String(status || 'neutral').toLowerCase();
  return <span className={`status-badge status-badge--${clean}`}>{children || titleCase(clean)}</span>;
}
