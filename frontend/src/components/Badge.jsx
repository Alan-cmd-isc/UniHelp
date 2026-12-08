import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/labels';

export function StatusBadge({ status }) {
  return (
    <span className={`badge badge--status badge--${String(status).toLowerCase()}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge badge--priority badge--prio-${String(priority).toLowerCase()}`}>
      {PRIORITY_LABELS[priority] || priority}
    </span>
  );
}

export function RoleBadge({ role }) {
  return <span className="badge badge--role">{role}</span>;
}
