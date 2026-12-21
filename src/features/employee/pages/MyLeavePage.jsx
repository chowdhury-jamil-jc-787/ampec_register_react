import { CertificatePicker } from '../components/CertificatePicker';
import { usePageRequest } from '../../../hooks/usePageRequest';
import { mergeUniqueRecords } from '../../../utils/pagedRecords';
import { useEffect, useMemo, useState } from 'react';
import { CalendarPlus, Eye } from 'lucide-react';
import { leaveApi } from '../../../api/leaveApi';
import { useSearchParams } from 'react-router-dom';
import { PageTransition } from '../../../components/animation/PageTransition';
import { Button } from '../../../components/common/Button';
import { FilterChip } from '../../../components/common/FilterChip';
import { InfoRow } from '../../../components/common/InfoRow';
import { IconButton } from '../../../components/common/IconButton';
import { InfiniteLoadTrigger } from '../../../components/common/InfiniteLoadTrigger';
import { Modal } from '../../../components/common/Modal';
import { ResponsiveDataTable } from '../../../components/common/ResponsiveDataTable';
import { StatusBadge } from '../../../components/common/StatusBadge';

import { useToast } from '../../../hooks/useToast';
import { formatSydneyDate, formatSydneyDateTime } from '../../../utils/dateTime';
import { titleCase } from '../../../utils/formatters';
import { LeaveRequestForm } from '../components/LeaveRequestForm';

export default function MyLeavePage() {
  const pageRequests = usePageRequest();

  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const leaveOpen = params.has('new');
  function setLeaveOpen(value) {
    setParams(value ? { new: 1 } : {}, { replace: true });
  }
  const [leaveItems, setLeaveItems] = useState([]);
  const [leaveCursor, setLeaveCursor] = useState(null);
  const [leaveHasMore, setLeaveHasMore] = useState(false);
  const [filter, setFilter] = useState('all');
  const [leaveLoading, setLeaveLoading] = useState(true);
  const [leaveMoreLoading, setLeaveMoreLoading] = useState(false);
  const [leaveError, setLeaveError] = useState('');
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [busyId, setBusyId] = useState(null);

  async function loadLeave(reset = true) {
    if (!reset && (leaveMoreLoading || !leaveHasMore)) return;
    const request = pageRequests.begin({ reset: reset, cursor: leaveCursor });
    if (!request) return;
    reset ? setLeaveLoading(true) : setLeaveMoreLoading(true);
    setLeaveError('');
    try {
      const data = await leaveApi.list({
        limit: 30,
        status: filter === 'all' ? undefined : filter,
        cursorId: reset ? undefined : leaveCursor,
      });
      if (!pageRequests.isCurrent(request)) return;
      setLeaveItems((current) => mergeUniqueRecords(reset ? [] : current, data.items || []));
      setLeaveCursor(data.next_cursor_id ?? null);
      setLeaveHasMore(
        pageRequests.commit(request, { nextCursor: data.next_cursor_id, hasMore: data.has_more }),
      );
    } catch (error) {
      if (!pageRequests.isCurrent(request)) return;
      setLeaveError(error.message || 'Unable to load leave requests.');
      showToast(error.message, { type: 'error' });
    } finally {
      if (pageRequests.finish(request)) {
        setLeaveLoading(false);
        setLeaveMoreLoading(false);
      }
    }
  }

  useEffect(() => {
    setLeaveItems([]);
    loadLeave(true);
  }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const visible = useMemo(
    () => (filter === 'all' ? leaveItems : leaveItems.filter((item) => item.status === filter)),
    [leaveItems, filter],
  );

  const columns = useMemo(
    () => [
      { key: 'type', header: 'Leave Type', render: (item) => titleCase(item.leave_type) },
      { key: 'start', header: 'Start Date', render: (item) => formatSydneyDate(item.start_date) },
      { key: 'end', header: 'End Date', render: (item) => formatSydneyDate(item.end_date) },
      { key: 'days', header: 'Days', render: (item) => item.total_days ?? '—' },
      {
        key: 'certificate',
        header: 'Certificate',
        render: (item) => titleCase(item.certificate_status),
      },
      {
        key: 'status',
        header: 'Status',
        render: (item) => <StatusBadge status={item.status}>{titleCase(item.status)}</StatusBadge>,
      },
      {
        key: 'action',
        header: 'Action',
        render: (item) => (
          <IconButton label="View leave request" onClick={() => openLeave(item)}>
            <Eye size={16} />
          </IconButton>
        ),
      },
    ],
    [],
  );

  async function openLeave(item) {
    try {
      setSelectedLeave(await leaveApi.detail(item.id));
    } catch (error) {
      showToast(error.message, { type: 'error' });
    }
  }

  async function upload(file) {
    if (!file || !selectedLeave) return;
    const id = selectedLeave.id;
    setBusyId(id);
    try {
      const { certificate_status, attachment } = await leaveApi.uploadCertificate(id, file);
      setSelectedLeave((item) =>
        item?.id === id
          ? { ...item, certificate_status, attachments: [...(item.attachments || []), attachment] }
          : item,
      );
      setLeaveItems((items) =>
        items.map((item) => (item.id === id ? { ...item, certificate_status } : item)),
      );
      showToast('Certificate uploaded.', { type: 'success' });
    } catch (e) {
      showToast(e.message, { type: 'error' });
    } finally {
      setBusyId(null);
    }
  }
  async function download(file) {
    try {
      const { data } = await leaveApi.attachment(selectedLeave.id, file.id);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(data);
      link.download = file.original_file_name || 'certificate';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch (e) {
      showToast(e.message, { type: 'error' });
    }
  }
  async function cancelLeave() {
    if (!selectedLeave) return;
    setBusyId(selectedLeave.id);
    try {
      const updated = await leaveApi.cancel(selectedLeave.id, 'Cancelled by employee');
      setSelectedLeave(updated);
      setLeaveItems((items) => items.map((item) => (item.id === updated.id ? updated : item)));
      showToast('Leave request cancelled.', { type: 'success' });
    } catch (error) {
      showToast(error.message, { type: 'error' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PageTransition className="page employee-profile-page">
      <section className="section-block leave-history-block">
        <div className="section-header">
          <h2>My Leave</h2>
          <Button icon={CalendarPlus} onClick={() => setLeaveOpen(true)}>
            Request Leave
          </Button>
        </div>
        <div className="filter-row">
          {['all', 'pending', 'approved', 'rejected', 'cancelled'].map((item) => (
            <FilterChip key={item} active={filter === item} onClick={() => setFilter(item)}>
              {titleCase(item)}
            </FilterChip>
          ))}
        </div>

        <ResponsiveDataTable
          columns={columns}
          rows={visible}
          loading={leaveLoading}
          error={leaveError}
          onRetry={() => loadLeave(true)}
          emptyTitle="No leave requests"
          emptyMessage="Your leave applications will appear here."
          className="responsive-data--my-leave"
        />

        <InfiniteLoadTrigger
          error={leaveError}
          hasMore={leaveHasMore}
          loading={leaveMoreLoading}
          onLoadMore={() => loadLeave(false)}
          endLabel={leaveItems.length ? 'All leave requests loaded.' : 'No leave requests.'}
        />
      </section>

      <Modal open={leaveOpen} onClose={() => setLeaveOpen(false)} title="New Leave Request" size="lg">
        <LeaveRequestForm
          onCancel={() => setLeaveOpen(false)}
          onCreated={(created) => {
            setFilter('all');
            setLeaveItems((items) => [created, ...items]);
            setLeaveOpen(false);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(selectedLeave)}
        onClose={() => setSelectedLeave(null)}
        title={selectedLeave ? titleCase(selectedLeave.leave_type) : 'Leave request'}
        subtitle={selectedLeave ? `Request #${selectedLeave.id}` : ''}
        size="lg"
        footer={
          selectedLeave?.status === 'pending' ? (
            <Button variant="danger" loading={busyId === selectedLeave.id} onClick={cancelLeave}>
              Cancel Request
            </Button>
          ) : null
        }
      >
        {selectedLeave && (
          <div className="leave-detail">
            <InfoRow
              label="Status"
              value={<StatusBadge status={selectedLeave.status}>{selectedLeave.status}</StatusBadge>}
            />
            <InfoRow
              label="Dates"
              value={
                selectedLeave.dates?.length
                  ? selectedLeave.dates.map((item) => formatSydneyDate(item.leave_date)).join(' · ')
                  : [selectedLeave.start_date, selectedLeave.end_date]
                      .map((d) => formatSydneyDate(d))
                      .join(' – ')
              }
            />
            <InfoRow label="Total days" value={selectedLeave.total_days} />
            <InfoRow label="Certificate" value={titleCase(selectedLeave.certificate_status)} />
            {selectedLeave.attachments?.map((file) => (
              <Button key={file.id} variant="soft" onClick={() => download(file)}>
                {file.original_file_name || 'Download certificate'}
              </Button>
            ))}
            {selectedLeave.leave_type === 'sick_leave' &&
              ['pending', 'approved'].includes(selectedLeave.status) && (
                <CertificatePicker busy={busyId != null} onChange={upload} />
              )}
            <InfoRow label="Submitted" value={formatSydneyDateTime(selectedLeave.submitted_at)} />
            {selectedLeave.reason && (
              <div className="note-box">
                <strong>Reason</strong>
                <p>{selectedLeave.reason}</p>
              </div>
            )}
            {selectedLeave.rejection_reason && (
              <div className="note-box note-box--danger">
                <strong>Rejection reason</strong>
                <p>{selectedLeave.rejection_reason}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </PageTransition>
  );
}
