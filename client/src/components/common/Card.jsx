import clsx from 'clsx';

export default function Card({ children, className = '', title, action, ...props }) {
  return (
    <div
      className={clsx(
        'glass-card p-6 bg-white dark:bg-dark-800/80 border border-gray-100 dark:border-dark-700/50 rounded-2xl shadow-sm',
        className
      )}
      {...props}
    >
      {(title || action) && (
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100 dark:border-dark-700/50">
          {title && <h3 className="text-base font-bold text-dark-900 dark:text-dark-100">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}
