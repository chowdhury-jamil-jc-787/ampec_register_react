import { AlertCircle, RefreshCw } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { EmptyState } from './EmptyState';
import { Button } from './Button';

function isActionColumn(column) {
  return column?.key === 'actions' || column?.key === 'action';
}

function TableSkeleton({ columns = 5, rows = 6 }) {
  return (
    <div className="responsive-data responsive-data--loading" aria-label="Loading records">
      <div className="responsive-data__table-wrap">
        <table className="responsive-data__table">
          <thead>
            <tr>
              {Array.from({ length: columns }, (_, index) => (
                <th key={index}><span className="skeleton-line skeleton-line--header" /></th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, rowIndex) => (
              <tr key={rowIndex}>
                {Array.from({ length: columns }, (_, columnIndex) => (
                  <td key={columnIndex}><span className="skeleton-line" /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="responsive-data__cards">
        {Array.from({ length: 4 }, (_, index) => (
          <div className="data-card data-card--skeleton" key={index}>
            <span className="skeleton-line skeleton-line--wide" />
            <span className="skeleton-line" />
            <span className="skeleton-line skeleton-line--short" />
          </div>
        ))}
      </div>
    </div>
  );
}

function TableError({ message, onRetry }) {
  return (
    <div className="data-error-state" role="alert">
      <span className="data-error-state__icon"><AlertCircle size={20} /></span>
      <div>
        <strong>Unable to load records</strong>
        <span>{message || 'Something went wrong while loading this data.'}</span>
      </div>
      {onRetry && <Button variant="soft" size="sm" icon={RefreshCw} onClick={onRetry}>Retry</Button>}
    </div>
  );
}

export function ResponsiveDataTable({
  columns,
  rows = [],
  rowKey = 'id',
  getRowKey,
  loading = false,
  error = '',
  onRetry,
  emptyTitle = 'No records found',
  emptyMessage = 'There is no data to display.',
  emptyIcon,
  className = '',
  stickyHeader = true,
  onRowClick,
  rowClassName,
}) {
  const reduceMotion = useReducedMotion();

  if (loading && rows.length === 0) {
    return <TableSkeleton columns={columns.length} />;
  }

  if (error && rows.length === 0) {
    return <TableError message={error} onRetry={onRetry} />;
  }

  if (!rows.length) {
    return <EmptyState icon={emptyIcon} title={emptyTitle} message={emptyMessage} />;
  }

  const rootClassName = [
    'responsive-data',
    stickyHeader ? 'responsive-data--sticky' : '',
    onRowClick ? 'responsive-data--clickable' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={rootClassName}>
      <div className="responsive-data__table-wrap">
        <table className="responsive-data__table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={[
                    column.headerClassName || '',
                    isActionColumn(column) ? 'responsive-data__action-head' : '',
                  ].filter(Boolean).join(' ')}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => {
              const key = getRowKey ? getRowKey(row, rowIndex) : row?.[rowKey] ?? rowIndex;
              const customRowClass = typeof rowClassName === 'function' ? rowClassName(row, rowIndex) : rowClassName;

              return (
                <motion.tr
                  key={key}
                  className={customRowClass || ''}
                  initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.22,
                    delay: reduceMotion ? 0 : Math.min(rowIndex * 0.018, 0.18),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={[
                        column.cellClassName || '',
                        isActionColumn(column) ? 'responsive-data__action-cell' : '',
                      ].filter(Boolean).join(' ')}
                      data-label={column.mobileLabel || column.header}
                    >
                      {column.render ? column.render(row, rowIndex) : row?.[column.key] ?? '—'}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="responsive-data__cards">
        {rows.map((row, rowIndex) => {
          const key = getRowKey ? getRowKey(row, rowIndex) : row?.[rowKey] ?? rowIndex;

          return (
            <motion.article
              className={['data-card', onRowClick ? 'data-card--clickable' : ''].filter(Boolean).join(' ')}
              key={key}
              initial={reduceMotion ? false : { opacity: 0, y: 7, scale: 0.994 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: reduceMotion ? 0 : 0.24,
                delay: reduceMotion ? 0 : Math.min(rowIndex * 0.02, 0.18),
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={onRowClick ? () => onRowClick(row, rowIndex) : undefined}
            >
              {columns.map((column) => (
                <div
                  className={[
                    'data-card__field',
                    isActionColumn(column) ? 'data-card__field--actions' : '',
                  ].filter(Boolean).join(' ')}
                  key={column.key}
                >
                  <span>{column.mobileLabel || column.header}</span>
                  <div>{column.render ? column.render(row, rowIndex) : row?.[column.key] ?? '—'}</div>
                </div>
              ))}
            </motion.article>
          );
        })}
      </div>

      {loading && rows.length > 0 && (
        <div className="responsive-data__append-loading" aria-live="polite">
          <span className="loading-mini-dot" />
          <span>Loading more records…</span>
        </div>
      )}
    </div>
  );
}
