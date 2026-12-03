"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { removeServerAction, renameServerAction } from "@/lib/account-actions";
import { alertsHref, NO_FILTER } from "@/lib/alerts";
import type { AccountServer } from "@/lib/server/account";
import { McItem } from "../../mc-ui";
import { EASE } from "../../ui";

function ago(ms: number) {
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return `${s} s temu`;
  if (s < 3600) return `${Math.round(s / 60)} min temu`;
  if (s < 86400) return `${Math.round(s / 3600)} h temu`;
  return `${Math.round(s / 86400)} dni temu`;
}

export function Metric({ label, value, tone }: { label: string; value: string; tone?: "ok" | "warn" | "danger" }) {
  return (
    <div className="rounded-xl bg-white/[0.02] px-3 py-2.5 shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
      <div className="truncate text-[11.5px] text-dim">{label}</div>
      <div suppressHydrationWarning className={`mt-0.5 truncate text-[15px] font-medium tabular-nums ${tone === "danger" ? "text-danger" : tone === "warn" ? "text-warn" : ""}`}>{value}</div>
    </div>
  );
}

function ServerName({ server }: { server: AccountServer }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(server.name);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const cancelled = useRef(false);

  const finish = () => {
    setEditing(false);
    const next = value.trim();
    if (cancelled.current || !next || next === server.name) return;
    start(async () => {
      const res = await renameServerAction(server.id, next);
      setError(res.ok ? "" : res.message);
    });
  };

  if (editing) {
    return (
      <input
        autoFocus
        value={value}
        maxLength={32}
        aria-label="Nazwa serwera"
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setValue(e.target.value)}
        onBlur={finish}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== "Escape") return;
          cancelled.current = e.key === "Escape";
          e.currentTarget.blur();
        }}
        className="-ml-2 h-7 w-full max-w-[280px] rounded-lg bg-white/[0.05] px-2 text-[16px] font-medium outline-none shadow-[0_0_0_1px_rgba(255,255,255,0.25)]"
      />
    );
  }
  return (
    <>
      <button
        type="button"
        title="Zmień nazwę"
        aria-label={`Zmień nazwę serwera ${server.name}`}
        onClick={() => {
          cancelled.current = false;
          setValue(server.name);
          setEditing(true);
        }}
        className="group/name -ml-2 flex h-7 max-w-full items-center gap-2 rounded-lg px-2 text-left transition-colors hover:bg-white/[0.05]"
      >
        <span className="truncate text-[16px] font-medium">{busy ? value.trim() : server.name}</span>
        <McItem name="nametag" className="size-4 shrink-0 opacity-0 transition-opacity group-hover/name:opacity-100 group-focus-visible/name:opacity-100 [@media(hover:none)]:opacity-100" />
      </button>
      {error && <p className="text-[12px] text-danger">{error}</p>}
    </>
  );
}

export function ServerCard({ s, index = 0 }: { s: AccountServer; index?: number }) {
  const [busy, start] = useTransition();
  return (
    <motion.section
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.5, ease: EASE, delay: index * 0.05 }}
      className="card @container p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.05] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]">
            <McItem name="grass" className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <ServerName server={s} />
            <div className="truncate text-[12.5px] text-dim">
              {/^\d+$/.test(s.address) ? `port ${s.address}` : s.address} · Minecraft {s.version} · plugin {s.pluginVersion}
            </div>
          </div>
        </div>
        <span suppressHydrationWarning className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] ${s.online ? "bg-ok/10 text-ok" : "text-dim shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"}`}>
          {s.online ? "połączono" : `offline, ${ago(s.lastSeen)}`}
        </span>
      </div>
      {s.online && (
        <div className="mt-5 grid grid-cols-2 gap-2 @lg:grid-cols-4">
          <Metric label="Gracze" value={`${s.players} / ${s.maxPlayers}`} />
          <Metric label="TPS" value={s.tps.toFixed(1)} tone={s.tps >= 19 ? "ok" : s.tps >= 15 ? "warn" : "danger"} />
          <Metric label="Tick" value={`${s.mspt.toFixed(1)} ms`} tone={s.mspt > 50 ? "danger" : s.mspt > 40 ? "warn" : undefined} />
          <Metric label="Ostatni kontakt" value={ago(s.lastSeen)} />
        </div>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Link href={`/panel/serwery/${s.id}`} className="inline-flex h-9 items-center justify-center gap-2 rounded-full bg-fg px-4 max-sm:w-full text-[13.5px] font-medium text-bg transition-colors hover:bg-[#e4e5e7]">
          <McItem name="comparator" className="size-4" />
          Przejdź do ustawień anticheata
        </Link>
        <Link href={alertsHref({ ...NO_FILTER, server: s.id })} className="inline-flex h-9 items-center justify-center rounded-full px-4 text-[13.5px] text-muted max-sm:w-full shadow-[0_0_0_1px_rgba(255,255,255,0.08)] transition-colors hover:bg-white/[0.05] hover:text-fg">
          Alerty
        </Link>
        {!s.online && (
          <button
            disabled={busy}
            onClick={() => window.confirm(`Usunąć serwer ${s.name} z listy razem z jego ustawieniami anticheata?`) && start(async () => void (await removeServerAction(s.id)))}
            className="ml-auto h-9 px-2 text-[13px] text-dim transition-colors hover:text-danger"
          >
            Usuń z listy
          </button>
        )}
      </div>
    </motion.section>
  );
}
