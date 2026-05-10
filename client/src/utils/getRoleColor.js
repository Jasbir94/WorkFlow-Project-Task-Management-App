export const getRoleColor = (role) => {
  switch (role) {
    case 'admin': return 'bg-purple-100 text-purple-700';
    case 'manager': return 'bg-blue-100 text-blue-700';
    case 'member': return 'bg-slate-100 text-slate-600';
    default: return 'bg-slate-100 text-slate-600';
  }
};

export const getPriorityColor = (priority) => {
  switch (priority) {
    case 'high': return 'bg-danger-50 text-danger-600 border border-danger-200';
    case 'medium': return 'bg-warning-50 text-warning-600 border border-amber-200';
    case 'low': return 'bg-success-50 text-success-600 border border-green-200';
    default: return 'bg-slate-100 text-slate-600';
  }
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'todo': return 'bg-blue-50 text-blue-600 border border-blue-200';
    case 'in-progress': return 'bg-warning-50 text-warning-600 border border-amber-200';
    case 'done': return 'bg-success-50 text-success-600 border border-green-200';
    default: return 'bg-slate-100 text-slate-600';
  }
};

export const getProjectStatusColor = (status) => {
  switch (status) {
    case 'active': return 'bg-success-50 text-success-600 border border-green-200';
    case 'archived': return 'bg-slate-100 text-slate-500 border border-slate-200';
    default: return 'bg-slate-100 text-slate-600';
  }
};

export const getInitials = (name) => {
  if (!name) return '??';
  return name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
};

export const getAvatarColor = (name) => {
  const colors = [
    'bg-violet-500', 'bg-blue-500', 'bg-green-500', 'bg-amber-500',
    'bg-rose-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-pink-500'
  ];
  if (!name) return colors[0];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
};
