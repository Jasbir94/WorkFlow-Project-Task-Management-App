import { clsx } from 'clsx';

const Card = ({ children, className = '', hover = false, onClick, ...props }) => {
  return (
    <div
      className={clsx(
        'card',
        hover && 'hover:shadow-card-hover transition-shadow duration-200 cursor-pointer',
        className
      )}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ title, subtitle, actions }) => (
  <div className="flex items-start justify-between p-6 pb-4">
    <div>
      <h3 className="section-title">{title}</h3>
      {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </div>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={clsx('px-6 pb-6', className)}>{children}</div>
);

export default Card;
