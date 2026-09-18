import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CalendarDays, CheckCheck, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../../api/adminApi';
import { IconButton } from '../../../components/common/IconButton';
import { formatSydneyDate } from '../../../utils/dateTime';
import { titleCase } from '../../../utils/formatters';

export function LeaveNotifications({ fallbackCount = 0 }) {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [dismissed, setDismissed] = useState(() => new Set());

  const load = useCallback(async () => {
    try {
      const data = await adminApi.leaveRequests({ status: 'pending', limit: 30 });
      setItems(data.items || []);
      setLoaded(true);
    } catch {
      setLoaded(true);
    }
  }, []);

  useEffect(() => { load(); const timer = window.setInterval(load, 60000); return () => window.clearInterval(timer); }, [load]);
  useEffect(() => {
    function close(event) { if (!rootRef.current?.contains(event.target)) setOpen(false); }
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);

  const visible = useMemo(() => items.filter((item) => !dismissed.has(item.id)), [items, dismissed]);
  const count = loaded ? visible.length : fallbackCount;
  function clear() { setDismissed(new Set(items.map((item) => item.id))); }
  function openLeave() { setOpen(false); navigate('/admin/leave'); }

  return (
    <div className="notification-control" ref={rootRef}>
      <IconButton label="Leave notifications" className="notification-bell" onClick={() => { setOpen((value) => !value); if (!open) load(); }}>
        <Bell size={17}/>{count > 0 && <motion.span className="notification-count" initial={{ scale: 0 }} animate={{ scale: 1 }}>{count > 99 ? '99+' : count}</motion.span>}
      </IconButton>
      <AnimatePresence>
        {open && <motion.div className="notification-menu" initial={{ opacity: 0, y: -8, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: .98 }} transition={{ type: 'spring', stiffness: 360, damping: 28 }}>
          <div className="notification-menu__head"><div><span className="eyebrow">Leave inbox</span><strong>Notifications</strong></div>{count > 0 && <span>{count}</span>}</div>
          <div className="notification-menu__list">
            {visible.length === 0 ? <div className="notification-empty"><CheckCheck size={23}/><strong>All clear</strong><span>No pending leave notifications.</span></div> : visible.slice(0,6).map((item) => <button type="button" key={item.id} className="notification-item" onClick={openLeave}>
              <span className="notification-item__icon"><CalendarDays size={16}/></span>
              <span><strong>{item.applicant?.full_name || item.applicant?.username || `User #${item.user_id}`}</strong><small>{titleCase(item.leave_type)} · {formatSydneyDate(item.start_date)}{item.end_date !== item.start_date ? ` - ${formatSydneyDate(item.end_date)}` : ''}</small></span>
              <ChevronRight size={14}/>
            </button>)}
          </div>
          <div className="notification-menu__foot"><button type="button" onClick={openLeave}>Open Leave Management</button>{visible.length > 0 && <button type="button" onClick={clear}>Clear notifications</button>}</div>
        </motion.div>}
      </AnimatePresence>
    </div>
  );
}
