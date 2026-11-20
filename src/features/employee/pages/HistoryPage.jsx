import { usePageRequest } from '../../../hooks/usePageRequest';
import { mergeUniqueRecords } from '../../../utils/pagedRecords';
import { useEffect, useMemo, useState } from 'react';
import { CalendarRange, Clock3, Eye } from 'lucide-react';
import { attendanceApi } from '../../../api/attendanceApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { IconButton } from '../../../components/common/IconButton';
import { InfoRow } from '../../../components/common/InfoRow';
import { InfiniteLoadTrigger } from '../../../components/common/InfiniteLoadTrigger';
import { BrandLoader } from '../../../components/common/BrandLoader';
import { Modal } from '../../../components/common/Modal';
import { PageHeader } from '../../../components/common/PageHeader';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { useToast } from '../../../hooks/useToast';
import { formatSydneyDate, formatSydneyTime } from '../../../utils/dateTime';

export default function HistoryPage() {
  const pageRequests = usePageRequest();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [nextBeforeDate, setNextBeforeDate] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  async function load(reset = true) {
    if (!reset && (moreLoading || !hasMore)) return;
    const request = pageRequests.begin({ reset: reset, cursor: nextBeforeDate });
    if (!request) return;
    reset ? setLoading(true) : setMoreLoading(true);
    setLoadError('');

    try {
      const data = await attendanceApi.history({
        limit: 10,
        beforeDate: reset ? undefined : nextBeforeDate,
      });
      if (!pageRequests.isCurrent(request)) return;
      setItems((current) => mergeUniqueRecords(reset ? [] : current, data.items || []));
      setNextBeforeDate(data.next_before_date || null);
      setHasMore(pageRequests.commit(request, { nextCursor: data.next_before_date, hasMore: data.has_more }));
    } catch (error) {
      if (!pageRequests.isCurrent(request)) return;
      setLoadError(error.message || 'Unable to load attendance history.');
      showToast(error.message, { type: 'error' });
    } finally {
      if (pageRequests.finish(request)) {
        setLoading(false);
        setMoreLoading(false);
      }
    }
  }

  useEffect(() => { load(true); }, []);

  async function openDay(date) {
    setDetailLoading(true);
    try {
      setDetail(await attendanceApi.day(date));
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally {
      setDetailLoading(false);
    }
  }

  const columns = useMemo(() => [
    { key: 'date', header: 'Date', render: (item) => formatSydneyDate(item.date) },
    { key: 'first_check_in', header: 'First Clock In', render: (item) => formatSydneyTime(item.first_check_in) },
    { key: 'last_check_out', header: 'Last Clock Out', render: (item) => formatSydneyTime(item.last_check_out) },
    { key: 'worked', header: 'Worked', render: (item) => item.total_worked_display || '0m' },
    { key: 'sessions', header: 'Sessions', render: (item) => item.session_count ?? (item.sessions?.length || 0) },
    { key: 'status', header: 'Status', render: (item) => <StatusBadge status={item.status || 'completed'}>{item.status || 'Recorded'}</StatusBadge> },
    { key: 'actions', header: 'Action', render: (item) => (
      <IconButton label="View attendance day" onClick={() => openDay(item.date)}>
        <Eye size={16} />
      </IconButton>
    ) },
  ], []);

  return (
    <PageTransition className="page">
      <PageHeader
        eyebrow="Your records"
        title="Attendance History"
        subtitle="Business-day summaries from the AMPEC backend."
      />

      <div className="history-toolbar">
        <span><CalendarRange size={16} /> Newest business days first</span>
        <small>Select View Day to inspect every session.</small>
      </div>

      <ResponsiveDataTable
        columns={columns}
        rows={items}
        loading={loading}
        error={loadError}
        onRetry={() => load(true)}
        emptyTitle="No attendance history"
        emptyMessage="Your completed and active sessions will appear here."
        className="responsive-data--history"
      />

      <InfiniteLoadTrigger error={loadError}
        hasMore={hasMore}
        loading={moreLoading}
        onLoadMore={() => load(false)}
        endLabel={items.length ? 'All attendance history loaded.' : 'No attendance history.'}
      />

      <Modal
        open={Boolean(detail) || detailLoading}
        onClose={() => setDetail(null)}
        title={detail?.date || 'Attendance day'}
        subtitle={detail ? `${detail.session_count} session(s) · ${detail.total_worked_display}` : 'Loading details…'}
        size="lg"
      >
        {detailLoading ? <BrandLoader compact label="Loading session details..." /> : detail && (
          <>
            <div className="detail-summary-grid">
              <InfoRow label="Worked" value={detail.total_worked_display} icon={Clock3} />
              <InfoRow label="First Clock In" value={formatSydneyTime(detail.first_check_in)} />
              <InfoRow label="Last Clock Out" value={formatSydneyTime(detail.last_check_out)} />
            </div>
            <div className="session-list">
              {(detail.sessions || []).map((session, index) => (
                <div className="session-row" key={session.id}>
                  <span className="session-row__index">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{formatSydneyTime(session.check_in_at)} → {formatSydneyTime(session.check_out_at)}</strong>
                    <span>{session.duration_display || '0m'}</span>
                  </div>
                  <StatusBadge status={session.status}>{session.is_missing_clock_out ? 'Missing Clock Out' : session.status}</StatusBadge>
                </div>
              ))}
            </div>
          </>
        )}
      </Modal>
    </PageTransition>
  );
}
