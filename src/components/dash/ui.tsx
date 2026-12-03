"use client";

import { animate, AnimatePresence, motion, useInView } from "motion/react";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { McItem } from "../mc-ui";
import { EASE } from "../ui";

export function PageHeader({ title, desc, actions }: { title: string; desc?: string; actions?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
    >
      <div>
        <h1 className="text-[26px] font-medium tracking-[-0.03em]">{title}</h1>
        {desc && <p className="mt-1 text-[14.5px] text-muted">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </motion.div>
  );
}

export function Block({
  children,
  className,
  delay = 0,
  title,
  action,
  pad = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  title?: string;
  action?: ReactNode;
  pad?: boolean;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE, delay }}
      className={`card overflow-hidden ${className ?? ""}`}
    >
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="text-[14px] font-medium">{title}</h2>
          {action}
        </div>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </motion.section>
  );
}

function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const done = useRef(false);
  useEffect(() => {
    const m = value.match(/^(\D*?)(\d[\d\s\u00a0]*(?:,\d+)?)(.*)$/);
    if (!ref.current) return;
    if (!m || done.current) {
      ref.current.textContent = value;
      return;
    }
    if (!inView) return;
    const [, pre, num, post] = m;
    const decimals = num.includes(",") ? num.split(",")[1].length : 0;
    const target = parseFloat(num.replace(/[\s\u00a0]/g, "").replace(",", "."));
    const el = ref.current;
    const ctrl = animate(0, target, {
      duration: 1.4,
      delay: delay + 0.15,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = pre + v.toLocaleString("pl-PL", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + post;
      },
      onComplete: () => {
        done.current = true;
        el.textContent = value;
      },
    });
    return () => ctrl.stop();
  }, [inView, delay, value]);
  return <span ref={ref}>{value}</span>;
}

export function Stat({
  label,
  value,
  delta,
  positive = true,
  delay = 0,
  spark,
}: {
  label: string;
  value: string;
  delta?: string;
  positive?: boolean;
  delay?: number;
  spark?: number[];
}) {
  const pts = spark ?? [];
  const max = Math.max(...pts, 1);
  const min = Math.min(...pts, 0);
  const d = pts.map((v, i) => `${(i / (pts.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 26}`).join(" ");
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE, delay }}
      whileHover={{ y: -3 }}
      className="card group p-5 transition-shadow duration-500 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.14),0_20px_40px_-20px_rgba(0,0,0,0.9)]"
    >
      <div className="text-[13px] text-muted">{label}</div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <div className="text-[28px] font-medium leading-none tracking-[-0.03em] tabular-nums">
            <CountUp value={value} delay={delay} />
          </div>
          {delta && <div className={`mt-2 text-[12.5px] ${positive ? "text-ok" : "text-danger"}`}>{delta}</div>}
        </div>
        {pts.length > 1 && (
          <svg viewBox="0 0 100 32" className="h-8 w-24" preserveAspectRatio="none">
            <motion.polyline
              points={d}
              fill="none"
              stroke="rgba(255,255,255,0.6)"
              strokeWidth="1.4"
              vectorEffect="non-scaling-stroke"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: EASE, delay: delay + 0.2 }}
            />
          </svg>
        )}
      </div>
    </motion.div>
  );
}

export function StatusDot({ tone = "ok", children }: { tone?: "ok" | "warn" | "danger" | "dim"; children: ReactNode }) {
  const c = { ok: "bg-ok", warn: "bg-warn", danger: "bg-danger", dim: "bg-dim" }[tone];
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px]">
      <span className={`size-1.5 rounded-full ${c}`} />
      {children}
    </span>
  );
}

export function Pill({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "ok" | "warn" | "danger" }) {
  const c = {
    default: "bg-white/[0.06] text-muted",
    ok: "bg-ok/10 text-ok",
    warn: "bg-warn/10 text-warn",
    danger: "bg-danger/10 text-danger",
  }[tone];
  return <span className={`inline-flex rounded-md px-1.5 py-0.5 text-[12px] font-medium ${c}`}>{children}</span>;
}

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left">
        <thead>
          <tr className="border-b border-line text-[12px] text-dim">
            {head.map((h, i) => (
              <th key={h + i} className={`px-5 py-2.5 font-medium ${i === head.length - 1 ? "text-right" : ""}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-[13.5px] [&>tr:last-child]:border-0 [&>tr]:border-b [&>tr]:border-line/70 [&>tr]:transition-colors [&>tr:hover]:bg-white/[0.02]">
          {children}
        </tbody>
      </table>
    </div>
  );
}

export function Td({ children, right = false, className }: { children: ReactNode; right?: boolean; className?: string }) {
  return <td className={`px-5 py-3 ${right ? "text-right" : ""} ${className ?? ""}`}>{children}</td>;
}

export function AreaLine({ values, labels }: { values: number[]; labels: string[] }) {
  const W = 600;
  const H = 180;
  const max = Math.max(...values) * 1.1;
  const p = values.map((v, i) => [(i / (values.length - 1)) * W, H - (v / max) * H] as const);
  let d = `M${p[0][0]},${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length; i++) {
    const cx = (p[i - 1][0] + p[i][0]) / 2;
    d += ` C${cx.toFixed(1)},${p[i - 1][1].toFixed(1)} ${cx.toFixed(1)},${p[i][1].toFixed(1)} ${p[i][0].toFixed(1)},${p[i][1].toFixed(1)}`;
  }
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-48 w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="dash-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="rgba(255,255,255,0.05)" />
        ))}
        <motion.path d={`${d} L${W},${H} L0,${H} Z`} fill="url(#dash-area)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.6 }} />
        <motion.path
          d={d}
          fill="none"
          stroke="#f7f8f8"
          strokeWidth="1.6"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
        />
      </svg>
      <div className="mt-2 flex justify-between text-[12px] text-dim">
        {labels.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-fg" : "bg-white/[0.12]"}`}
      aria-pressed={on}
      aria-label={label}
    >
      <motion.span
        className={`absolute top-0.5 size-4 rounded-full ${on ? "bg-bg" : "bg-white/70"}`}
        animate={{ left: on ? 18 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 32 }}
      />
    </button>
  );
}

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={`h-9 rounded-lg bg-white/[0.03] px-3 text-[13.5px] text-fg outline-none shadow-[0_0_0_1px_rgba(255,255,255,0.08)] transition-shadow placeholder:text-dim focus:shadow-[0_0_0_1px_rgba(255,255,255,0.35)] ${className ?? ""}`}
    />
  );
}

export type SelectOption = { value: string; label: string };

export function Select({
  value,
  options,
  onChange,
  label,
  placeholder = "Wybierz",
  align = "left",
  disabled,
  className = "",
}: {
  value: string;
  options: SelectOption[];
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
  align?: "left" | "right";
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState(0);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.children[cur]?.scrollIntoView({ block: "nearest" });
  }, [open, cur]);

  const show = () => {
    setCur(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (o: SelectOption | undefined) => {
    if (!o) return;
    setOpen(false);
    trigger.current?.focus();
    if (o.value !== value) onChange(o.value);
  };
  const onKey = (e: KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        show();
      }
      return;
    }
    if (e.key === "Tab") return setOpen(false);
    const move: Record<string, number> = { ArrowDown: Math.min(options.length - 1, cur + 1), ArrowUp: Math.max(0, cur - 1), Home: 0, End: options.length - 1 };
    if (e.key in move) {
      e.preventDefault();
      setCur(move[e.key]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(options[cur]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      trigger.current?.focus();
    }
  };

  return (
    <div ref={root} className={`relative ${className}`} onKeyDown={onKey}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-activedescendant={open ? `${id}-${cur}` : undefined}
        className={`flex h-9 w-full items-center gap-2 rounded-lg pl-3 pr-2 text-left text-[13.5px] transition-[background-color,box-shadow] disabled:opacity-60 ${open ? "bg-white/[0.06] shadow-[0_0_0_1px_rgba(255,255,255,0.22)]" : "bg-white/[0.03] shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:bg-white/[0.05]"}`}
      >
        <span className={`min-w-0 flex-1 truncate ${selected ? "text-fg" : "text-muted"}`}>{selected?.label ?? placeholder}</span>
        <McItem name="next" className={`size-4 shrink-0 transition-transform duration-300 ${open ? "-rotate-90" : "rotate-90"}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.18, ease: EASE }}
            className={`absolute top-full z-30 mt-1.5 w-max min-w-full max-w-[280px] rounded-xl bg-[#131416] p-1 shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_24px_60px_-16px_rgba(0,0,0,0.9)] ${align === "right" ? "right-0 origin-top-right" : "left-0 origin-top-left"}`}
          >
            <ul ref={list} id={`${id}-list`} role="listbox" aria-label={label} className="max-h-[264px] overflow-y-auto overscroll-contain [scrollbar-width:thin]">
              {options.map((o, i) => (
                <li
                  key={o.value}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={o.value === value}
                  onPointerMove={() => cur !== i && setCur(i)}
                  onClick={() => pick(o)}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-[7px] text-[13.5px] ${i === cur ? "bg-white/[0.07] text-fg" : "text-muted"}`}
                >
                  <span className="min-w-0 flex-1 truncate">{o.label}</span>
                  <McItem name="confirm" className={`size-[18px] shrink-0 ${o.value === value ? "" : "opacity-0"}`} />
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  if (pages <= 1) return null;
  const near = [1, page - 1, page, page + 1, pages].filter((n) => n >= 1 && n <= pages);
  const shown = pages <= 7 ? Array.from({ length: pages }, (_, i) => i + 1) : [...new Set(near)];
  const arrow = "flex size-9 items-center justify-center rounded-full text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.08)] transition-colors hover:bg-white/[0.06] hover:text-fg disabled:pointer-events-none disabled:opacity-30";
  return (
    <nav aria-label="Strony" className="flex items-center justify-center gap-3">
      <button type="button" aria-label="Poprzednia strona" disabled={page <= 1} onClick={() => onPage(page - 1)} className={arrow}>
        <McItem name="next" className="size-4 rotate-180" />
      </button>
      <div className="flex items-center gap-0.5">
        {shown.map((n, i) => (
          <span key={n} className="flex items-center gap-0.5">
            {i > 0 && n - shown[i - 1] > 1 && <span className="w-5 text-center text-[13px] text-dim">…</span>}
            <button
              type="button"
              aria-label={`Strona ${n}`}
              aria-current={n === page ? "page" : undefined}
              onClick={() => n !== page && onPage(n)}
              className={`h-9 min-w-9 rounded-full px-2 text-[13.5px] tabular-nums transition-colors ${n === page ? "bg-white/[0.1] text-fg" : "text-muted hover:text-fg"}`}
            >
              {n}
            </button>
          </span>
        ))}
      </div>
      <button type="button" aria-label="Następna strona" disabled={page >= pages} onClick={() => onPage(page + 1)} className={arrow}>
        <McItem name="next" className="size-4" />
      </button>
    </nav>
  );
}

export function CopyLabel({ copied }: { copied: boolean }) {
  return (
    <span className={`flex shrink-0 items-center gap-1.5 text-[12.5px] transition-colors ${copied ? "text-ok" : "text-muted group-hover:text-fg"}`}>
      <McItem name={copied ? "confirm" : "paper"} className={copied ? "-mx-px size-[18px]" : "size-4"} />
      {copied ? "Skopiowano" : "Skopiuj"}
    </span>
  );
}
