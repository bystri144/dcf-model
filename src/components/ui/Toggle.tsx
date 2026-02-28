interface ToggleProps {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (val: string) => void;
  className?: string;
}

export function Toggle({ label, options, value, onChange, className = '' }: ToggleProps) {
  return (
    <div className={`mb-3 ${className}`}>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      <div className="inline-flex rounded-md border border-slate-300 bg-slate-100 p-0.5">
        {options.map(o => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors
              ${value === o.value
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}
