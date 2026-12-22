"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export type Opt<T extends string> = { value: T; label: string };

const Chevron = () => (
  <svg className="gm-sel-chev" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/** A drop-down box. The icon sits on the box only; the options are plain text. */
export default function Select<T extends string>({ label, icon, value, options, onChange }: { label: string; icon: ReactNode; value: T; options: Opt<T>[]; onChange: (v: T) => void }) {
  const [open, setOpen] = useState(false);
  const [hot, setHot] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const cur = options.findIndex((o) => o.value === value);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => root.current && !root.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        root.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  const pick = (i: number) => {
    const option = options[i];
    if (!option) return;
    onChange(option.value);
    setOpen(false);
    root.current?.querySelector("button")?.focus();
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setOpen(false);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        setHot(cur);
        return setOpen(true);
      }
      setHot((h) => (h + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (e.key === "Home" && open) {
      e.preventDefault();
      setHot(0);
    } else if (e.key === "End" && open) {
      e.preventDefault();
      setHot(options.length - 1);
    } else if (open && e.key.length === 1) {
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()));
      if (i >= 0) setHot(i);
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      pick(hot);
    }
  };
  return (
    <div className={`gm-sel${open ? " open" : ""}`} ref={root} onKeyDown={key}>
      <button type="button" className="gm-sel-btn" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={`${label}: ${options[cur]?.label}`} onMouseDown={(e) => e.preventDefault()} onClick={() => { setHot(cur); setOpen((o) => !o); }}>
        {icon}
        <span>{options[cur]?.label}</span>
        <Chevron />
      </button>
      {open && (
        <ul className="gm-sel-list" id={id} role="listbox" aria-label={label} aria-activedescendant={`${id}-${hot}`}>
          {options.map((o, i) => (
            <li key={o.value} id={`${id}-${i}`} role="option" aria-selected={o.value === value} className={i === hot ? "hot" : undefined} onMouseEnter={() => setHot(i)} onPointerDown={(e) => e.preventDefault()} onClick={() => pick(i)}>
              {o.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const Ico = ({ children }: { children: ReactNode }) => (
  <svg className="gm-sel-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
export const SortIcon = () => (
  <Ico>
    <path d="m21 16-4 4-4-4" />
    <path d="M17 20V4" />
    <path d="m3 8 4-4 4 4" />
    <path d="M7 4v16" />
  </Ico>
);
export const FilterIcon = () => (
  <Ico>
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </Ico>
);
export const GridIcon = () => (
  <Ico>
    <rect width="7" height="7" x="3" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="3" rx="1" />
    <rect width="7" height="7" x="14" y="14" rx="1" />
    <rect width="7" height="7" x="3" y="14" rx="1" />
  </Ico>
);
export const CalendarIcon = () => (
  <Ico>
    <path d="M8 2v4" />
    <path d="M16 2v4" />
    <rect width="18" height="18" x="3" y="4" rx="2" />
    <path d="M3 10h18" />
  </Ico>
);
