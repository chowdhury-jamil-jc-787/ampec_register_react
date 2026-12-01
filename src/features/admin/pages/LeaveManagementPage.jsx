import { usePageRequest } from '../../../hooks/usePageRequest';
import { mergeUniqueRecords } from '../../../utils/pagedRecords';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, Check, Download, Eye, FileBadge2, Printer, X } from 'lucide-react';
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

function matchesLeaveSearch(item, term) {
  if (!term) return true;
  const applicant = item.applicant || {};
  return [
    applicant.full_name, applicant.employee_no, applicant.username,
    applicant.department, applicant.position, item.leave_type,
    item.reason, item.status,
  ].filter(Boolean).join(' ').toLowerCase().includes(term);
}

async function fetchPrintableLeaves(status, term, isCancelled, onProgress) {
  const records = new Map();
  const cursors = new Set();
  let cursorId;
  while (!isCancelled()) {
    const data = await adminApi.leaveRequests({
      status: status === 'all' ? undefined : status,
      limit: 50,
      cursorId,
    });
    if (isCancelled()) return null;
    if (!Array.isArray(data?.items) || typeof data.has_more !== 'boolean') {
      throw new Error('Unexpected leave report response.');
    }
    for (const item of data.items) {
      if (item.id == null) throw new Error('A leave record is missing its ID.');
      if (matchesLeaveSearch(item, term)) records.set(String(item.id), item);
    }
    onProgress(records.size);
    if (!data.has_more) return [...records.values()];
    const next = data.next_cursor_id;
    if (next == null || cursors.has(String(next)) || !data.items.length) {
      throw new Error('Unable to load all leave requests. Please retry.');
    }
    cursors.add(String(next));
    cursorId = next;
  }
  return null;
}

function renderLeavePrintReport(printWindow, records, status, term) {
  const doc = printWindow.document;
  doc.title = 'AMPEC - Leave Management Report';
  const style = doc.createElement('style');
  style.textContent = `
    @page { size: A4 landscape; margin: 12mm; }
    * { box-sizing: border-box; }
    body { margin: 24px; font: 13px/1.45 Arial, sans-serif; color: #243746; background: #fff; }
    header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; border-bottom: 2px solid #0d766e; padding-bottom: 12px; margin-bottom: 14px; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    p { margin: 4px 0; }
    .brand { font-size: 18px; font-weight: 800; color: #075e58; }
    .meta { color: #526675; font-size: 12px; }
    .controls { margin-bottom: 16px; display: flex; gap: 8px; flex-wrap: wrap; }
    button { border: 1px solid #0d766e; border-radius: 7px; padding: 8px 14px; background: #0d766e; color: #fff; font: inherit; cursor: pointer; }
    .table-wrap { width: 100%; overflow-x: auto; }
    table { width: 100%; min-width: 760px; border-collapse: collapse; table-layout: fixed; }
    th, td { border: 1px solid #aebfc8; padding: 9px 6px; text-align: center; vertical-align: middle; overflow-wrap: anywhere; }
    th { background: #e4f1ef; color: #254b50; font-weight: 700; }
    td { background: #fff; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    .empty { padding: 20px; }
    @media print {
      body { margin: 0; font-size: 9pt; }
      .controls { display: none !important; }
      .table-wrap { overflow: visible; }
      table { min-width: 0; }
      th, td { padding: 5pt 4pt; }
      header { break-after: avoid; }
      * { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    }
  `;
  doc.head.replaceChildren(style);
  doc.title = 'AMPEC - Leave Management Report';
  doc.body.replaceChildren();
  function add(parent, tag, text, className) {
    const element = doc.createElement(tag);
    if (text != null) element.textContent = String(text);
    if (className) element.className = className;
    parent.appendChild(element);
    return element;
  }
  const controls = add(doc.body, 'div', null, 'controls');
  const printButton = add(controls, 'button', 'Print / Save PDF');
  printButton.type = 'button';
  printButton.onclick = () => printWindow.print();
  const header = add(doc.body, 'header');
  const heading = add(header, 'div');
  add(heading, 'h1', 'Leave Management Report');
  add(heading, 'p', `Status: ${titleCase(status)} | Requests: ${records.length}${term ? ' | Search applied' : ''}`, 'meta');
  add(heading, 'p', `Generated: ${formatSydneyDateTime(new Date().toISOString())} (Sydney time)`, 'meta');
  add(header, 'div', 'AMPEC Technologies', 'brand');
  const wrap = add(doc.body, 'div', null, 'table-wrap');
  const table = add(wrap, 'table');
  const headers = ['No.', 'Employee', 'Employee No.', 'Department', 'Start Date', 'End Date', 'Leave Type', 'Days', 'Certificate', 'Status'];
  const widths = [4, 16, 10, 11, 10, 10, 14, 5, 10, 10];
  const colgroup = add(table, 'colgroup');
  widths.forEach((width) => { add(colgroup, 'col').style.width = `${width}%`; });
  const headerRow = add(add(table, 'thead'), 'tr');
  headers.forEach((label) => { add(headerRow, 'th', label).scope = 'col'; });
  const tbody = add(table, 'tbody');
  records.forEach((item, index) => {
    const applicant = item.applicant || {};
    const leaveType = [titleCase(item.leave_type || ''), item.other_leave_type].filter(Boolean).join(' - ');
    const row = add(tbody, 'tr');
    [
      index + 1,
      applicant.full_name || applicant.username || `User #${item.user_id}`,
      applicant.employee_no || '—', applicant.department || '—',
      formatSydneyDate(item.start_date), formatSydneyDate(item.end_date),
      leaveType || '—', item.total_days ?? '—',
      titleCase(item.certificate_status || '') || '—', titleCase(item.status || '') || '—',
    ].forEach((value) => add(row, 'td', value));
  });
  if (!records.length) {
    const cell = add(add(tbody, 'tr'), 'td', 'No leave requests match the selected filters.', 'empty');
    cell.colSpan = headers.length;
  }
}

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
  const [printing, setPrinting] = useState(false);
  const printFlight = useRef(null);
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

  const visible = useMemo(() => items.filter((item) => matchesLeaveSearch(item, debouncedSearch)), [items, debouncedSearch]);

  useEffect(() => () => {
    printFlight.current?.close();
    printFlight.current = null;
  }, []);

  async function printLeaveRequests() {
    if (printFlight.current) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      showToast('Please allow pop-ups to print the leave report.', { type: 'error' });
      return;
    }
    printFlight.current = printWindow;
    setPrinting(true);
    const term = search.trim().toLowerCase();
    const isCancelled = () => printWindow.closed || printFlight.current !== printWindow;
    try {
      printWindow.opener = null;
      const doc = printWindow.document;
      doc.title = 'Preparing leave report';
      doc.body.textContent = 'Loading all matching leave requests…';
      const records = await fetchPrintableLeaves(status, term, isCancelled, (count) => {
        doc.body.textContent = `Preparing leave report… ${count} matching requests loaded.`;
      });
      if (isCancelled() || !records) return;
      renderLeavePrintReport(printWindow, records, status, term);
      try {
        printWindow.focus();
        printWindow.print();
      } catch {
        // The report has its own Print button if automatic printing is blocked.
      }
    } catch (error) {
      if (!isCancelled()) {
        printWindow.close();
        showToast(error.message || 'Unable to prepare the leave report.', { type: 'error' });
      }
    } finally {
      if (printFlight.current === printWindow) {
        printFlight.current = null;
        setPrinting(false);
      }
    }
  }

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

      <div className="admin-toolbar" style={{ flexWrap: 'wrap' }}>
        <SearchBox value={search} onChange={setSearch} placeholder="Search employee, department, leave type..." suggestions={searchSuggestions} />
        <div className="chip-row">{FILTERS.map((item) => <FilterChip key={item} active={status === item} onClick={() => setStatus(item)}>{titleCase(item)}</FilterChip>)}</div>
        <Button icon={Printer} loading={printing} disabled={printing} onClick={printLeaveRequests}>
          Print / Save PDF
        </Button>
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
