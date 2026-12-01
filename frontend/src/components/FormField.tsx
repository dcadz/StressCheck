import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { AlertIcon, ChevronDownIcon } from "./Icons";

interface FieldShellProps {
  id: string;
  label: string;
  required?: boolean;
  optional?: boolean;
  helper?: string;
  allowed: string;
  error?: string;
  children: ReactNode;
}

export function FieldShell({
  id,
  label,
  required,
  optional,
  helper,
  allowed,
  error,
  children,
}: FieldShellProps) {
  return (
    <div>
      <div className="mb-2 flex min-h-6 items-center gap-2">
        <label htmlFor={id} className="text-base font-bold text-slate-800 dark:text-slate-100">
          {label}
          {required && <span className="ml-1 text-indigo-600 dark:text-indigo-300" aria-label="required">*</span>}
        </label>
        {optional && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500 dark:bg-slate-700 dark:text-slate-300">
            Optional
          </span>
        )}
      </div>
      {children}
      <div id={`${id}-help`} className="mt-2 space-y-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
        <p className="font-semibold text-slate-600 dark:text-slate-300">Allowed: {allowed}</p>
        {helper && <p>{helper}</p>}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-1.5 text-sm font-semibold text-red-700 dark:text-red-300">
          <AlertIcon className="mt-px size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

export function TextInput({
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
  return (
    <input
      {...props}
      aria-invalid={Boolean(error)}
      aria-describedby={`${props.id}-help${error ? ` ${props.id}-error` : ""}`}
      className={`form-control ${error ? "form-control-error" : ""}`}
    />
  );
}

export function CustomSelect({
  id,
  value,
  onChange,
  onBlur,
  error,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const options = ["Male", "Female"];

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, []);

  const select = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-options`}
        aria-haspopup="listbox"
        aria-activedescendant={value ? `${id}-${value.toLowerCase()}` : undefined}
        onClick={() => setOpen((current) => !current)}
        onBlur={(event) => {
          if (!rootRef.current?.contains(event.relatedTarget as Node)) {
            setOpen(false);
            onBlur();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const currentIndex = options.indexOf(value);
            const direction = event.key === "ArrowDown" ? 1 : -1;
            select(options[(currentIndex + direction + options.length) % options.length]);
          }
        }}
        className={`form-control flex items-center justify-between text-left ${error ? "form-control-error" : ""}`}
        aria-invalid={Boolean(error)}
        aria-describedby={`${id}-help${error ? ` ${id}-error` : ""}`}
      >
        <span>{value}</span>
        <ChevronDownIcon className={`size-4 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          id={`${id}-options`}
          role="listbox"
          aria-label="Sex"
          className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          {options.map((option) => (
            <button
              id={`${id}-${option.toLowerCase()}`}
              key={option}
              type="button"
              role="option"
              aria-selected={value === option}
              onClick={() => select(option)}
              className={`focus-ring block w-full rounded-lg px-3 py-2.5 text-left text-[15px] font-medium ${
                value === option
                  ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200"
                  : "text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
