import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title = 'Nothing here yet', message = 'No records match this view.', action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon"><Icon size={28} /></div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}
