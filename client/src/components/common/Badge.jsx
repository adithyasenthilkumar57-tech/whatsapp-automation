import clsx from 'clsx';

const statusMap = {
  ACTIVE: 'badge-success',
  INACTIVE: 'badge-warning',
  INVALID: 'badge-danger',
  DRAFT: 'badge-neutral',
  SCHEDULED: 'badge-info',
  RUNNING: 'badge-success',
  PAUSED: 'badge-warning',
  COMPLETED: 'badge-success',
  FAILED: 'badge-danger',
  SENT: 'badge-info',
  DELIVERED: 'badge-success',
  READ: 'badge-success',
  QUEUED: 'badge-neutral',
  PENDING: 'badge-warning',
  ADMIN: 'badge-danger',
  USER: 'badge-info',
};

export default function Badge({ children, status, variant, className = '' }) {
  const badgeClass = variant ? `badge-${variant}` : statusMap[status] || 'badge-neutral';
  return (
    <span className={clsx(badgeClass, className)}>
      {children || status}
    </span>
  );
}
