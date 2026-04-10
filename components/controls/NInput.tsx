'use client';

interface NInputProps {
  value: number;
  onChange: (n: number) => void;
  disabled: boolean;
}

export default function NInput({ value, onChange, disabled }: NInputProps) {
  const handleRange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(parseInt(e.target.value, 10));
  };
  const handleNumber = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseInt(e.target.value, 10);
    if (!isNaN(v) && v >= 2 && v <= 100) onChange(v);
  };

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-gray-300">
        N = {value} &nbsp;
        <span className="text-gray-500 font-normal">({value} supporters + {value} opponents = {value * 2} seats)</span>
      </label>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={2}
          max={100}
          value={value}
          onChange={handleRange}
          disabled={disabled}
          className="flex-1 accent-indigo-500"
        />
        <input
          type="number"
          min={2}
          max={100}
          value={value}
          onChange={handleNumber}
          disabled={disabled}
          className="w-16 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-sm text-white text-center"
        />
      </div>
    </div>
  );
}
