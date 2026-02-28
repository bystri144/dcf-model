interface NumberInputProps {
  label: string;
  value: number | null;
  onChange: (val: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  tooltip?: string;
  error?: string;
  warning?: string;
  disabled?: boolean;
  className?: string;
}

export function NumberInput({
  label, value, onChange, suffix, min, max, step = 0.1,
  tooltip, error, warning, disabled, className = '',
}: NumberInputProps) {
  return (
    <div className={`mb-3 ${className}`}>
      <label className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1">
        {label}
        {suffix && <span className="text-slate-400 font-normal">{suffix}</span>}
        {tooltip && (
          <span className="relative group cursor-help">
            <span className="text-slate-400 text-xs">&#9432;</span>
            <span className="absolute left-6 bottom-0 hidden group-hover:block bg-slate-800 text-white text-xs rounded px-2 py-1 w-56 z-50 shadow-lg">
              {tooltip}
            </span>
          </span>
        )}
      </label>
      <input
        type="number"
        value={value ?? ''}
        onChange={e => {
          const raw = e.target.value;
          if (raw === '' || raw === '-') return;
          onChange(parseFloat(raw));
        }}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className={`w-full px-3 py-1.5 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-slate-100 disabled:text-slate-400
          ${error ? 'border-red-400' : warning ? 'border-amber-400' : 'border-slate-300'}`}
      />
      {error && <p className="text-xs text-red-600 mt-0.5">{error}</p>}
      {warning && !error && <p className="text-xs text-amber-600 mt-0.5">{warning}</p>}
    </div>
  );
}
