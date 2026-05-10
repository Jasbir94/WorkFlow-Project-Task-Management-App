import { forwardRef } from 'react';
import { clsx } from 'clsx';

const Input = forwardRef(({
  label,
  error,
  hint,
  required,
  className = '',
  type = 'text',
  ...props
}, ref) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-slate-700">
          {label}
          {required && <span className="text-danger-500 ml-1">*</span>}
        </label>
      )}
      <input
        ref={ref}
        type={type}
        className={clsx(
          'input-field',
          error && 'input-error',
          className
        )}
        {...props}
      />
      {error && (
        <p className="text-xs text-danger-600 flex items-center gap-1">
          <span>⚠</span> {error}
        </p>
      )}
      {hint && !error && (
        <p className="text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export const Select = forwardRef(({ label, error, required, children, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-danger-500 ml-1">*</span>}
      </label>
    )}
    <select
      ref={ref}
      className={clsx('input-field', error && 'input-error', className)}
      {...props}
    >
      {children}
    </select>
    {error && <p className="text-xs text-danger-600">⚠ {error}</p>}
  </div>
));

Select.displayName = 'Select';

export const Textarea = forwardRef(({ label, error, required, className = '', ...props }, ref) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-danger-500 ml-1">*</span>}
      </label>
    )}
    <textarea
      ref={ref}
      className={clsx('input-field resize-none', error && 'input-error', className)}
      rows={3}
      {...props}
    />
    {error && <p className="text-xs text-danger-600">⚠ {error}</p>}
  </div>
));

Textarea.displayName = 'Textarea';

export default Input;
