import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const ThemedDropdown = ({ label, value, options, placeholder, onChange }) => {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const root = useRef(null);
  const selected = options.find((option) => option.value === value);
  useEffect(() => { const close = (event) => { if (!root.current?.contains(event.target)) setOpen(false); }; document.addEventListener("mousedown", close); return () => document.removeEventListener("mousedown", close); }, []);
  const choose = (option) => { onChange(option.value); setOpen(false); };
  const keyDown = (event) => {
    if (["ArrowDown", "ArrowUp", "Enter", " ", "Escape", "Home", "End"].includes(event.key)) event.preventDefault();
    if (event.key === "Escape") return setOpen(false);
    if (!open && ["Enter", " ", "ArrowDown"].includes(event.key)) return setOpen(true);
    if (event.key === "ArrowDown") setHighlighted((index) => Math.min(index + 1, options.length - 1));
    if (event.key === "ArrowUp") setHighlighted((index) => Math.max(index - 1, 0));
    if (event.key === "Home") setHighlighted(0);
    if (event.key === "End") setHighlighted(options.length - 1);
    if (open && (event.key === "Enter" || event.key === " ")) choose(options[highlighted]);
  };
  return <div ref={root} className="relative" onKeyDown={keyDown}>
    <span className="sr-only" id={`${label.replace(/\s+/g, "-").toLowerCase()}-label`}>{label}</span>
    <button type="button" className="input flex items-center justify-between text-left" role="combobox" aria-label={label} aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen((current) => !current)}><span className={selected ? "text-white" : "text-slate-500"}>{selected?.label || placeholder}</span><ChevronDown size={16} className={`transition ${open ? "rotate-180" : ""}`} /></button>
    {open && <div className="absolute z-50 mt-2 max-h-64 w-full overflow-auto rounded-xl border border-white/10 bg-panel p-1 shadow-2xl" role="listbox" aria-label={label}>{options.map((option, index) => <button type="button" key={option.value} role="option" aria-selected={option.value === value} className={`block w-full rounded-lg px-3 py-2.5 text-left text-sm transition ${option.value === value ? "bg-brand/20 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"} ${index === highlighted ? "ring-1 ring-brand/60" : ""}`} onMouseEnter={() => setHighlighted(index)} onClick={() => choose(option)}>{option.label}</button>)}</div>}
  </div>;
};
