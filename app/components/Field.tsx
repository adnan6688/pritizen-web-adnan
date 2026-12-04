export function Field({
  label,
  name,
  type = "text",
  placeholder,
  autoComplete,
  value,
  onChange,
  readOnly = false,
  minLength,
}: {
  label: string;
  name: string;
  type?: string;
  placeholder: string;
  autoComplete?: string;
  value?: string;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  minLength?: number;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-[#292d27]">{label}</span>
      <input
        className="h-[50px] w-full rounded-xl border border-[#e4e6df] bg-white px-4 text-sm text-[#20231f] outline-none transition placeholder:text-[#9b9f98] hover:border-[#cbd0c2] focus:border-[#84916a] focus:ring-4 focus:ring-[#84916a]/15 read-only:bg-[#f3f1e8]"
        type={type}
        name={name}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        readOnly={readOnly}
      />
    </label>
  );
}
