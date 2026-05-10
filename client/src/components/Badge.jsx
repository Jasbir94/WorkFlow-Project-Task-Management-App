import { clsx } from 'clsx';

const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-600',
    primary: 'bg-primary-100 text-primary-700',
    success: 'bg-success-50 text-success-600 border border-green-200',
    warning: 'bg-warning-50 text-warning-600 border border-amber-200',
    danger: 'bg-danger-50 text-danger-600 border border-danger-200',
    purple: 'bg-purple-100 text-purple-700',
    blue: 'bg-blue-100 text-blue-700',
  };

  return (
    <span className={clsx('badge', variants[variant], className)}>
      {children}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const config = {
    high: { variant: 'danger', label: '🔴 High' },
    medium: { variant: 'warning', label: '🟡 Medium' },
    low: { variant: 'success', label: '🟢 Low' },
  }[priority] || { variant: 'default', label: priority };

  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export const StatusBadge = ({ status }) => {
  const config = {
    todo: { variant: 'blue', label: 'To Do' },
    'in-progress': { variant: 'warning', label: 'In Progress' },
    done: { variant: 'success', label: 'Done' },
    active: { variant: 'success', label: 'Active' },
    archived: { variant: 'default', label: 'Archived' },
  }[status] || { variant: 'default', label: status };

  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export const RoleBadge = ({ role }) => {
  const config = {
    admin: { variant: 'purple', label: 'Admin' },
    manager: { variant: 'blue', label: 'Manager' },
    member: { variant: 'default', label: 'Member' },
  }[role] || { variant: 'default', label: role };

  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export default Badge;
