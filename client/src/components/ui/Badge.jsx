import React from 'react';
import { cn } from '../../utils/cn';

const Badge = ({ children, variant = 'default', className }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300',
    primary: 'bg-primary/10 text-primary dark:bg-indigo-500/20 dark:text-indigo-400',
    success: 'bg-success/10 text-success dark:bg-emerald-500/20 dark:text-emerald-400',
    warning: 'bg-warning/10 text-warning dark:bg-amber-500/20 dark:text-amber-400',
    danger: 'bg-danger/10 text-danger dark:bg-rose-500/20 dark:text-rose-400',
  };

  return (
    <span className={cn('inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  );
};

export default Badge;
