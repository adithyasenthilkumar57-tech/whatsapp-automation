import { Search, X } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  const [term, setTerm] = useState(value || '');

  useEffect(() => {
    setTerm(value || '');
  }, [value]);

  const handleClear = () => {
    setTerm('');
    onChange('');
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setTerm(val);
    onChange(val);
  };

  return (
    <div className="relative w-full max-w-xs">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-dark-400">
        <Search className="w-4 h-4" />
      </div>
      <input
        type="text"
        value={term}
        onChange={handleChange}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-dark-900 dark:text-dark-100 placeholder-dark-400 input-focus"
      />
      {term && (
        <button
          onClick={handleClear}
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-dark-400 hover:text-dark-600"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
