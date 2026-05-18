import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function CustomSelect({ value, onChange, options, placeholder = "Select", className = "" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = options.find((option) => option.value === value) || options.find((option) => option.label === value);

  useEffect(() => {
    const close = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-center justify-between gap-3 rounded-lg border border-green-900/15 bg-white px-4 py-3 text-left font-bold text-dark shadow-sm outline-none transition hover:border-primary/50 focus:border-primary focus:ring-4 focus:ring-accent/20"
      >
        <span className={selected ? "" : "text-dark/45"}>{selected?.label || placeholder}</span>
        <ChevronDown size={18} className={`text-primary transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="absolute z-[70] mt-2 max-h-72 w-full overflow-auto rounded-lg border border-green-900/10 bg-white p-2 shadow-soft">
          {options.map((option) => {
            const active = option.value === value || option.label === value;
            return (
              <button
                type="button"
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-bold transition ${active ? "bg-primary text-white" : "text-dark hover:bg-green-50"}`}
              >
                <span>{option.label}</span>
                {active && <Check size={16} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export const toOptions = (items) => items.map((item) => typeof item === "string" ? { label: item, value: item } : item);
