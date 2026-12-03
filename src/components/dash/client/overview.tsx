"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { AccountLicense, AccountServer, Release } from "@/lib/server/account";
import { McItem } from "../../mc-ui";
import { useSite } from "../../site-context";
import { EASE } from "../../ui";
import { Block, PageHeader, Pill } from "../ui";
import { CopyBlock, CopyKey, daysLeft, EmptyState, formatDate, Locked, plural, useAutoRefresh } from "./common";
import { ServerCard } from "./server-card";

function Fact({ label, value, note, children }: { label: string; value: ReactNode; note: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col p-5 sm:p-6">
      <div className="text-[13px] text-muted">{label}</div>
      <div className="mt-2 flex items-center gap-2.5 text-[26px] font-medium leading-none tracking-[-0.03em] tabular-nums">{value}</div>
      {children}
      <div className="mt-3 text-[13px] text-dim">{note}</div>
    </div>
  );
}

function Slots({ total, filled }: { total: number; filled: number }) {
  return (
    <div className="mt-4 flex gap-1" aria-hidden>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 flex-1 rounded-full ${i < filled ? "bg-ok" : "bg-white/[0.08]"}`} />
      ))}
    </div>
  );
}

function LicenseCard({ license, online }: { license: AccountLicense; online: number }) {
  const { discordUrl } = useSite();
  const left = daysLeft(license.expiresAt);
  const ending = left !== null && left <= 5;
  const max = license.maxServers;
  const free = max === null ? null : Math.max(0, max - online);
  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="card overflow-hidden">
      <div className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
        <Fact
          label="Twój pakiet"
          value={
            <>
              {license.planName}
              <Pill tone={ending ? "warn" : "ok"}>{ending ? "kończy się" : "aktywny"}</Pill>
            </>
          }
          note={
            license.billing === "lifetime" ? (
              "Lifetime"
            ) : (
              <a href={discordUrl} target="_blank" rel="noopener noreferrer" className="text-muted underline-offset-4 transition-colors hover:text-fg hover:underline">
                Przedłuż na Discordzie
              </a>
            )
          }
        />
        <Fact
          label="Pozostało"
          value={left === null ? "Bez limitu" : `${left} ${plural(left, "dzień", "dni", "dni")}`}
          note={left === null ? "Pakiet nie wygasa" : `Ważny do ${formatDate(license.expiresAt)}`}
        >
          {left !== null && (
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.08]" aria-hidden>
              <div className={`h-full rounded-full ${ending ? "bg-warn" : "bg-fg"}`} style={{ width: `${Math.min(100, (left / 30) * 100)}%` }} />
            </div>
          )}
        </Fact>
        <Fact
          label="Serwery"
          value={max === null ? `${online}` : `${online} z ${max}`}
          note={free === null ? "Możesz podłączyć dowolną liczbę serwerów" : free === 0 ? "Wszystkie miejsca są zajęte" : `Możesz podłączyć jeszcze ${free} ${plural(free, "serwer", "serwery", "serwerów")}`}
        >
          {max !== null && <Slots total={max} filled={online} />}
        </Fact>
      </div>
      <div className="border-t border-line p-5 sm:px-6">
        <div className="mb-2 text-[13px] text-muted">Klucz licencji</div>
        <CopyKey value={license.key} />
      </div>
    </motion.section>
  );
}

export function ClientOverview({
  nick,
  email,
  licenses,
  release,
  servers,
}: {
  nick: string;
  email: string;
  licenses: AccountLicense[];
  release: Release | null;
  servers: AccountServer[];
}) {
  const online = servers.filter((s) => s.online);
  useAutoRefresh(licenses.length > 0 && online.length === 0 ? 5000 : 10000);

  if (licenses.length === 0) {
    return (
      <>
        <PageHeader title="Kokpit" desc={`Cześć, ${nick}. Konto jest gotowe, brakuje tylko pakietu.`} />
        <Locked email={email}>Zacznij od wybrania pakietu</Locked>
      </>
    );
  }

  const shown = (online.length > 0 ? online : servers).slice(0, 3);
  const steps: { t: string; d: string; extra?: ReactNode }[] = [
    {
      t: "Pobierz plugin",
      d: release ? "Plik nie zawiera checków. Plugin pobiera je z naszego serwera dopiero po sprawdzeniu Twojej licencji." : "Plik pojawi się tutaj, gdy opublikujemy pierwszą wersję.",
      extra: release && (
        <>
          <a href="/api/download" className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-fg px-5 text-[14px] font-medium text-bg transition-colors hover:bg-[#e4e5e7]">
            <McItem name="minecart" className="size-4" />
            Pobierz FraudGuard {release.version}
          </a>
          {release.notes.trim() && (
            <details className="mt-3 text-[13px] text-muted">
              <summary className="cursor-pointer transition-colors hover:text-fg">Co nowego</summary>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-dim">{release.notes.trim()}</p>
            </details>
          )}
        </>
      ),
    },
    { t: "Wrzuć plik do folderu plugins i uruchom serwer", d: "Powstanie folder plugins/FraudGuard z plikiem config.yml." },
    { t: "Wklej klucz do config.yml", d: "Podmień linię license:", extra: <CopyBlock className="mt-2" code={`license: "${licenses[0].key}"`} /> },
    { t: "Wpisz w konsoli fg reload", d: "Serwer w kilka sekund pojawi się w kokpicie jako połączony." },
    { t: "Ustaw anticheata", d: "Każdy serwer ma własne ustawienia. Kliknij nazwę serwera, żeby ją zmienić, na przykład na BoxPvP." },
  ];

  return (
    <>
      <PageHeader
        title="Kokpit"
        desc={
          online.length === 0
            ? `Cześć, ${nick}. Czekamy na połączenie z Twoim serwerem.`
            : `Cześć, ${nick}. Anticheat działa na ${online.length} ${plural(online.length, "serwerze", "serwerach", "serwerach")}.`
        }
      />

      <div className="grid gap-4">
        {licenses.map((l) => (
          <LicenseCard key={l.id} license={l} online={online.filter((s) => s.licenseId === l.id).length} />
        ))}

        <div className="grid items-start gap-4 lg:grid-cols-2">
          {servers.length === 0 ? (
            <Block pad={false} delay={0.06} className="lg:order-last">
              <EmptyState icon="grass" title="Czekamy na pierwsze połączenie">
                Zrób kroki z instrukcji. Serwer pojawi się tutaj sam.
              </EmptyState>
            </Block>
          ) : (
            <div className="grid gap-4">
              {shown.map((s, i) => (
                <ServerCard key={s.id} s={s} index={i} />
              ))}
              {servers.length > shown.length && (
                <Link href="/panel/serwery" className="px-1 text-[13.5px] text-muted transition-colors hover:text-fg">
                  Wszystkie serwery ({servers.length})
                </Link>
              )}
            </div>
          )}

          <Block title="Jak wgrać plugin na serwer" delay={0.12}>
            <ol className="space-y-5">
              {steps.map((s, i) => (
                <li key={s.t} className="flex gap-3.5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[11.5px] shadow-[0_0_0_1px_rgba(255,255,255,0.18)]">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[14px] leading-6">{s.t}</div>
                    <div className="text-[13px] leading-relaxed text-dim">{s.d}</div>
                    {s.extra}
                  </div>
                </li>
              ))}
            </ol>
          </Block>
        </div>
      </div>
    </>
  );
}
