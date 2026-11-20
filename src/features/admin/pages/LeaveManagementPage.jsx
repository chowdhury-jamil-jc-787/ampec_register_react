import { usePageRequest } from '../../../hooks/usePageRequest';
import { mergeUniqueRecords } from '../../../utils/pagedRecords';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, Download, Eye, FileBadge2, Search, X } from 'lucide-react';
import { adminApi } from '../../../api/adminApi';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { FilterChip } from '../../../components/common/FilterChip';
import { InfiniteLoadTrigger } from '../../../components/common/InfiniteLoadTrigger';
import { IconButton } from '../../../components/common/IconButton';
import { Modal } from '../../../components/common/Modal';
import { PageHeader } from '../../../components/common/PageHeader';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { SearchBox } from '../../../components/common/SearchBox';
import { StatusBadge } from '../../../components/common/StatusBadge';
import { TextArea } from '../../../components/common/TextArea';
import { useDebounce } from '../../../hooks/useDebounce';
import { useToast } from '../../../hooks/useToast';
import { useAuth } from '../../../hooks/useAuth';
import { hasPermission } from '../../../utils/permissions';
import { formatSydneyDate, formatSydneyDateTime } from '../../../utils/dateTime';
import { titleCase } from '../../../utils/formatters';

const FILTERS = ['pending', 'approved', 'rejected', 'cancelled', 'all'];

export default function LeaveManagementPage() {
  const pageRequests = usePageRequest();
  const { showToast } = useToast();
  const { user } = useAuth();
  const canApprove = hasPermission(user, 'leave.approve');
  const canReject = hasPermission(user, 'leave.reject');
  const [status, setStatus] = useState('pending');
  const [items, setItems] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [moreLoading, setMoreLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [decision, setDecision] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [loadError, setLoadError] = useState('');
  const debouncedSearch = useDebounce(search, 250).trim().toLowerCase();

  const load = useCallback(async ({ append = false } = {}) => {
    if (append && (moreLoading || !hasMore)) return;
    const request = pageRequests.begin({ reset: !append, cursor: cursor });
    if (!request) return;
    append ? setMoreLoading(true) : setLoading(true);
    setLoadError('');

    try {
      const data = await adminApi.leaveRequests({
        status: status === 'all' ? undefined : status,
        limit: 30,
        cursorId: append ? cursor : undefined,
      });
      if (!pageRequests.isCurrent(request)) return;
      setItems((current) => mergeUniqueRecords(!append ? [] : current, data.items || []));
      setCursor(data.next_cursor_id ?? null);
      setHasMore(pageRequests.commit(request, { nextCursor: data.next_cursor_id, hasMore: data.has_more }));
    } catch (error) {
      if (!pageRequests.isCurrent(request)) return;
      setLoadError(error.message || 'Unable to load leave requests.');
      showToast(error.message, { type: 'error' });
    } finally {
      if (pageRequests.finish(request)) {
        setLoading(false);
        setMoreLoading(false);
      }
    }
  }, [status, cursor, moreLoading, hasMore, showToast]);

  useEffect(() => {
    setCursor(null);
    setItems([]);
    setHasMore(false);
    load({ append: false });
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps


  const searchSuggestions = useMemo(() => {
    const seen = new Set();
    const result = [];
    items.forEach((item) => {
      const applicant = item.applicant || {};
      [
        [applicant.full_name, applicant.department || applicant.username || 'Employee'],
        [applicant.username, 'Username'],
        [applicant.department, 'Department'],
        [item.leave_type, 'Leave type'],
      ].forEach(([title, subtitle]) => {
        const value = String(title || '').trim();
        const key = value.toLowerCase();
        if (value && !seen.has(key)) {
          seen.add(key);
          result.push({ id: `${subtitle}-${key}`, title: value, subtitle });
        }
      });
    });
    return result.slice(0, 40);
  }, [items]);

  const visible = useMemo(() => {
    if (!debouncedSearch) return items;
    return items.filter((item) => {
      const applicant = item.applicant || {};
      return [
        applicant.full_name,
        applicant.employee_no,
        applicant.username,
        applicant.department,
        applicant.position,
        item.leave_type,
        item.reason,
        item.status,
      ].filter(Boolean).join(' ').toLowerCase().includes(debouncedSearch);
    });
  }, [items, debouncedSearch]);

  const columns = useMemo(() => [
    {
      key: 'employee',
      header: 'Employee',
      render: (item) => {
        const applicant = item.applicant || {};
        return (
          <div className="table-person table-person--text-only">
            <div>
              <strong>{applicant.full_name || applicant.username || `User #${item.user_id}`}</strong>
              <span>{applicant.employee_no || '—'} · {applicant.department || 'No department'}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: 'dates',
      header: 'Dates',
      render: (item) => (
        <div className="table-stack"><strong>{formatSydneyDate(item.start_date)}</strong><span>to {formatSydneyDate(item.end_date)}</span></div>
      ),
    },
    { key: 'leave_type', header: 'Leave Type', render: (item) => titleCase(item.leave_type) },
    { key: 'total_days', header: 'Days', render: (item) => `${item.total_days} day${item.total_days === 1 ? '' : 's'}` },
    { key: 'certificate_status', header: 'Certificate', render: (item) => item.certificate_status === 'uploaded' ? 'Uploaded' : titleCase(item.certificate_status) },
    { key: 'status', header: 'Status', render: (item) => <StatusBadge status={item.status}>{titleCase(item.status)}</StatusBadge> },
    {
      key: 'actions',
      header: 'Action',
      render: (item) => (
        <IconButton label="Review leave request" onClick={() => openRequest(item)}>
          <Eye size={16} />
        </IconButton>
      ),
    },
  ], []);

  async function openRequest(item) {
    try {
      setSelected(await adminApi.leaveRequest(item.id));
    } catch (error) {
      showToast(error.message, { type: 'error' });
    }
  }

  async function submitDecision() {
    if ((decision === 'approve' && !canApprove) || (decision === 'reject' && !canReject)) return;
    setBusy(true);
    try {
      if (decision === 'approve') await adminApi.approveLeave(selected.id, note.trim() || null);
      else await adminApi.rejectLeave(selected.id, note.trim());
      showToast(decision === 'approve' ? 'Leave request approved.' : 'Leave request rejected.', { type: 'success' });
      setDecision(null);
      setSelected(null);
      setNote('');
      await load({ append: false });
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally {
      setBusy(false);
    }
  }

  async function downloadAttachment(attachment) {
    try {
      const response = await adminApi.leaveAttachment(selected.id, attachment.id);
      const url = URL.createObjectURL(response.data);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = attachment.original_file_name || `attachment-${attachment.id}`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      showToast(error.message, { type: 'error' });
    }
  }

  return (
    <PageTransition className="page leave-admin-page">
      <PageHeader
        eyebrow="People operations"
        title="Leave Management"
        subtitle="Review requests, certificates and employee leave dates"
      />

      <div className="admin-toolbar">
        <SearchBox value={search} onChange={setSearch} placeholder="Search employee, department, leave type..." suggestions={searchSuggestions} />
        <div className="chip-row">{FILTERS.map((item) => <FilterChip key={item} active={status === item} onClick={() => setStatus(item)}>{titleCase(item)}</FilterChip>)}</div>
      </div>

      <ResponsiveDataTable
        columns={columns}
        rows={visible}
        loading={loading}
        error={loadError}
        onRetry={() => load({ append: false })}
        emptyIcon={CalendarDays}
        emptyTitle="No leave requests"
        emptyMessage="No requests match the current filters."
        className="responsive-data--leave"
      />

      <InfiniteLoadTrigger error={loadError}
        hasMore={hasMore}
        loading={moreLoading}
        onLoadMore={() => load({ append: true })}
        endLabel={items.length ? 'All leave requests loaded.' : 'No leave requests.'}
      />

      <Modal
        open={Boolean(selected)}
        onClose={() => { setSelected(null); setDecision(null); }}
        title="Leave Request"
        subtitle={selected ? `${selected.applicant?.full_name || selected.applicant?.username} · ${formatSydneyDate(selected.start_date)} to ${formatSydneyDate(selected.end_date)}` : ''}
        size="lg"
        footer={selected?.status === 'pending' && (canReject || canApprove) ? (
          <>
            {canReject && <Button variant="dangerSoft" icon={X} onClick={() => { setDecision('reject'); setNote(''); }}>Reject</Button>}
            {canApprove && <Button icon={Check} onClick={() => { setDecision('approve'); setNote(''); }}>Approve</Button>}
          </>
        ) : null}
      >
        {selected && (
          <div className="leave-detail-grid">
            <div className="detail-block"><span>Leave type</span><strong>{titleCase(selected.leave_type)}</strong>{selected.other_leave_type && <small>{selected.other_leave_type}</small>}</div>
            <div className="detail-block"><span>Status</span><StatusBadge status={selected.status} /></div>
            <div className="detail-block"><span>Dates</span><strong>{selected.total_days} business day{selected.total_days === 1 ? '' : 's'}</strong><small>{(selected.dates || []).map((date) => formatSydneyDate(date.leave_date)).join(' · ')}</small></div>
            <div className="detail-block"><span>Submitted</span><strong>{formatSydneyDateTime(selected.submitted_at)}</strong></div>
            <div className="detail-block detail-block--wide"><span>Reason</span><p>{selected.reason || 'No reason provided.'}</p></div>
            {selected.rejection_reason && <div className="detail-block detail-block--wide"><span>Rejection reason</span><p>{selected.rejection_reason}</p></div>}
            <div className="detail-block detail-block--wide">
              <span>Attachments</span>
              {selected.attachments?.length ? (
                <div className="attachment-list">
                  {selected.attachments.map((attachment) => (
                    <button key={attachment.id} type="button" onClick={() => downloadAttachment(attachment)}>
                      <FileBadge2 size={17} /><span>{attachment.original_file_name}</span><Download size={15} />
                    </button>
                  ))}
                </div>
              ) : <p>No attachment uploaded.</p>}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(decision) && (decision === 'approve' ? canApprove : canReject)}
        onClose={() => setDecision(null)}
        title={decision === 'approve' ? 'Approve Leave Request' : 'Reject Leave Request'}
        subtitle={decision === 'approve' ? 'An approval note is optional.' : 'Provide a clear rejection reason.'}
        footer={(
          <>
            <Button variant="ghost" onClick={() => setDecision(null)}>Cancel</Button>
            <Button variant={decision === 'approve' ? 'primary' : 'danger'} loading={busy} disabled={decision === 'reject' && note.trim().length < 3} onClick={submitDecision}>
              {decision === 'approve' ? 'Approve Request' : 'Reject Request'}
            </Button>
          </>
        )}
      >
        <TextArea
          label={decision === 'approve' ? 'Approval note (optional)' : 'Rejection reason'}
          required={decision === 'reject'}
          minLength={decision === 'reject' ? 3 : undefined}
          maxLength={1000}
          rows="4"
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </Modal>
    </PageTransition>
  );
}
