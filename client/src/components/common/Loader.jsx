import { Loader2 } from 'lucide-react';

export default function Loader({ size = 'md', text = 'Loading...' }) {
  const sizeMap = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <Loader2 className={`${sizeMap[size]} text-brand-500 animate-spin mb-3`} />
      {text && <p className="text-sm font-medium text-dark-500 dark:text-dark-400">{text}</p>}
    </div>
  );
}
