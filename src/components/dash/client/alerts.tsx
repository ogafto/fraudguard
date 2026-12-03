"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { alertsHref, REMOVED, type AlertFilter } from "@/lib/alerts";
import type { AccountAlert, AccountServer } from "@/lib/server/account";
import { McItem } from "../../mc-ui";
import { McHead } from "../../mc-head";
import { Block, Input, PageHeader, Pager, Pill, Select } from "../ui";
import { EmptyState, Locked, plural, useAutoRefresh } from "./common";

const ACTION: Record<string, { label: string; tone: "default" | "warn" | "danger" }> = {
  flag: { label: "flaga", tone: "default" },
  kick: { label: "kick", tone: "warn" },
  ban: { label: "ban", tone: "danger" },
};

const TZ = "Europe/Warsaw";
const day = (d: Date) => d.toLocaleDateString("pl-PL", { timeZone: TZ });

function time(ms: number) {
  const d = new Date(ms);
  return day(d) === day(new Date())
    ? d.toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: TZ })
    : d.toLocaleString("pl-PL", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: TZ });
}

export function AlertRow({ a, realSkin = true }: { a: AccountAlert; realSkin?: boolean }) {
  return (
    <div className="grid h-[58px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 @xl:grid-cols-[auto_minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,0.7fr)_56px_92px] @xl:px-5">
      <McHead name={a.player} real={realSkin} className="size-8 rounded-lg" />
      <div className="min-w-0">
        <div className="truncate text-[14px]">{a.player}</div>
        <div className="truncate text-[12px] text-dim @xl:hidden">
          {a.check} ({a.type}) · VL {a.vl}
          {a.server && ` · ${a.server}`}
        </div>
        <div className="hidden truncate text-[12px] text-dim @xl:block" title={a.details}>
          {a.details}
        </div>
      </div>
      <div className="hidden min-w-0 @xl:block">
        <div className="truncate text-[13.5px]">
          {a.check} <span className="text-dim">({a.type})</span>
        </div>
        <div className="text-[12px] tabular-nums text-muted">VL {a.vl}</div>
      </div>
      <div className={`hidden truncate text-[13.5px] @xl:block ${a.server ? "text-muted" : "text-dim"}`}>{a.server ?? "Usunięty serwer"}</div>
      <span>
        <Pill tone={ACTION[a.action]?.tone ?? "default"}>{ACTION[a.action]?.label ?? a.action}</Pill>
      </span>
      <span className="hidden text-right text-[12px] tabular-nums text-dim @xl:block">{time(a.createdAt)}</span>
    </div>
  );
}

export function ClientAlerts({
  email,
  locked,
  filter,
  alerts,
  facets,
  servers,
  summary,
  realSkins = true,
}: {
  email: string;
  locked: boolean;
  filter: AlertFilter;
  alerts: { rows: AccountAlert[]; pages: number };
  facets: { checks: string[]; counts: Record<string, number> };
  servers: AccountServer[];
  summary: { day: number; bans: number; kicks: number };
  realSkins?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(filter.q);
  const [busy, start] = useTransition();
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useAutoRefresh(filter.page === 1 ? 15000 : null);
  useEffect(() => () => clearTimeout(typing.current), []);

  const go = (next: Partial<AlertFilter>) => {
    clearTimeout(typing.current);
    start(() => router.replace(alertsHref({ ...filter, q: q.trim(), page: 1, ...next }), { scroll: false }));
  };

  const empty = facets.checks.length === 0;
  if (locked && empty) {
    return (
      <>
        <PageHeader title="Alerty" desc="Flagi, kicki i bany z Twoich serwerów." />
        <Locked email={email}>Alerty pojawią się po aktywacji pakietu</Locked>
      </>
    );
  }

  const selected = servers.find((s) => s.id === filter.server);
  const tabs = [
    { id: "", name: "Wszystkie serwery", count: Object.values(facets.counts).reduce((a, b) => a + b, 0), dot: "" },
    ...servers.map((s) => ({ id: s.id, name: s.name, count: facets.counts[s.id] ?? 0, dot: s.online ? "bg-ok" : "bg-dim" })),
    ...(facets.counts[REMOVED] ? [{ id: REMOVED, name: "Usunięte serwery", count: facets.counts[REMOVED], dot: "" }] : []),
  ];

  return (
    <>
      <PageHeader
        title="Alerty"
        desc={`Ostatnie 24 godziny: ${summary.day} ${plural(summary.day, "alert", "alerty", "alertów")}, ${summary.kicks} ${plural(summary.kicks, "kick", "kicki", "kicków")}, ${summary.bans} ${plural(summary.bans, "ban", "bany", "banów")}`}
        actions={
          selected && (
            <Link href={`/panel/serwery/${selected.id}`} className="inline-flex h-9 items-center gap-2 rounded-full bg-fg px-4 text-[13.5px] font-medium text-bg transition-colors hover:bg-[#e4e5e7]">
              <McItem name="comparator" className="size-4" />
              Przejdź do ustawień anticheata
            </Link>
          )
        }
      />
      <div className="mb-4 flex gap-2 overflow-x-auto p-px [scrollbar-width:none]" role="group" aria-label="Serwer">
        {tabs.map((t) => {
          const on = t.id === filter.server;
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => !on && go({ server: t.id })}
              className={`flex h-10 shrink-0 items-center gap-2.5 rounded-xl px-4 text-[14px] transition-colors ${on ? "bg-white/[0.08] text-fg shadow-[0_0_0_1px_rgba(255,255,255,0.16)]" : "text-muted shadow-[0_0_0_1px_rgba(255,255,255,0.08)] hover:bg-white/[0.04] hover:text-fg"}`}
            >
              {t.dot && <span className={`size-2 rounded-full ${t.dot}`} />}
              <span className="max-w-[200px] truncate">{t.name}</span>
              <span className="text-[12.5px] tabular-nums text-dim">{t.count}</span>
            </button>
          );
        })}
      </div>
      <Block pad={false} className="overflow-visible!">
        <div className="grid gap-2 border-b border-line p-4 sm:grid-cols-[minmax(0,1fr)_150px_180px]">
          <div className="relative">
            <McItem name="search" className="pointer-events-none absolute left-3 top-1/2 size-3 -translate-y-1/2" />
            <Input
              value={q}
              maxLength={16}
              aria-label="Szukaj gracza"
              onChange={(e) => {
                const value = e.target.value;
                setQ(value);
                clearTimeout(typing.current);
                typing.current = setTimeout(() => go({ q: value.trim() }), 300);
              }}
              placeholder="Szukaj gracza…"
              className="w-full pl-8"
            />
          </div>
          <Select
            label="Rodzaj"
            value={filter.action}
            onChange={(action) => go({ action })}
            options={[
              { value: "", label: "Każdy rodzaj" },
              { value: "flag", label: "Flagi" },
              { value: "kick", label: "Kicki" },
              { value: "ban", label: "Bany" },
            ]}
          />
          <Select label="Check" value={filter.check} onChange={(check) => go({ check })} options={[{ value: "", label: "Każdy check" }, ...facets.checks.map((c) => ({ value: c, label: c }))]} align="right" />
        </div>
        {alerts.rows.length === 0 ? (
          <div className="min-h-[320px]">
            <EmptyState icon="bell" title={empty ? "Na razie cisza" : "Nic nie pasuje do filtrów"}>
              {empty ? "Gdy plugin wykryje cheatera, flaga pojawi się tutaj w kilka sekund." : "Zmień wyszukiwanie albo filtry."}
            </EmptyState>
          </div>
        ) : (
          <ul className={`@container divide-y divide-line transition-opacity duration-200 ${alerts.pages > 1 ? "min-h-[580px]" : "min-h-[320px]"} ${busy ? "opacity-50" : ""}`}>
            {alerts.rows.map((a) => (
              <li key={a.id}>
                <AlertRow a={a} realSkin={realSkins} />
              </li>
            ))}
          </ul>
        )}
        {alerts.pages > 1 && (
          <div className="border-t border-line p-3">
            <Pager page={filter.page} pages={alerts.pages} onPage={(page) => go({ page })} />
          </div>
        )}
      </Block>
    </>
  );
}
