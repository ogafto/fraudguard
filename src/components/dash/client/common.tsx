"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { IconDiscord } from "../../icons";
import { McItem, type SpriteName } from "../../mc-ui";
import { useSite } from "../../site-context";
import { EASE } from "../../ui";
import { CopyLabel } from "../ui";

export const formatDate = (ms: number | null) =>
  ms ? new Date(ms).toLocaleDateString("pl-PL", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Warsaw" }) : "";

export const daysLeft = (ms: number | null) => (ms ? Math.max(0, Math.ceil((ms - Date.now()) / 86_400_000)) : null);

export const plural = (n: number, one: string, few: string, many: string) =>
  n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many;

export function useAutoRefresh(ms: number | null) {
  const router = useRouter();
  useEffect(() => {
    if (!ms || !window.location.pathname.startsWith("/panel")) return;
    const id = setInterval(() => router.refresh(), ms);
    return () => clearInterval(id);
  }, [router, ms]);
}

export function CopyKey({ value, className = "" }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
      className={`group flex w-full items-center gap-3 rounded-xl bg-black/30 px-4 py-3 text-left shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] transition-colors hover:bg-black/40 ${className}`}
    >
      <McItem name="key" className="size-4 shrink-0" />
      <span className="min-w-0 flex-1 truncate font-mono text-[14px] tracking-wide">{value}</span>
      <CopyLabel copied={copied} />
    </button>
  );
}

export function CopyBlock({ code, className = "" }: { code: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={`flex items-center gap-1 rounded-xl bg-black/30 pr-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)] ${className}`}>
      <pre className="min-w-0 flex-1 overflow-x-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed text-muted">{code}</pre>
      <button
        type="button"
        onClick={() => {
          navigator.clipboard?.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        }}
        className="group shrink-0 rounded-lg bg-white/[0.06] px-2.5 py-1"
      >
        <CopyLabel copied={copied} />
      </button>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon: SpriteName;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <motion.span
        initial={{ scale: 0.6, opacity: 0, rotate: -12 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 16 }}
        className="flex size-12 items-center justify-center rounded-2xl bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
      >
        <McItem name={icon} className="size-6" />
      </motion.span>
      <p className="mt-4 text-[15px] font-medium">{title}</p>
      {children && <div className="mt-1.5 max-w-[380px] text-[13.5px] leading-relaxed text-muted">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function NoServers() {
  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="card">
      <EmptyState
        icon="grass"
        title="Żaden serwer nie jest jeszcze połączony"
        action={
          <Link href="/panel" className="inline-flex h-10 items-center rounded-full bg-fg px-5 text-[14px] font-medium text-bg transition-colors hover:bg-[#e4e5e7]">
            Przejdź do kokpitu
          </Link>
        }
      >
        Pobierz plugin z kokpitu i wpisz klucz. Gdy plugin się połączy, serwer pojawi się tutaj sam.
      </EmptyState>
    </motion.section>
  );
}

export function DiscordButton({ children = "Kup pakiet na Discordzie" }: { children?: string }) {
  const { discordUrl } = useSite();
  return (
    <a
      href={discordUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex h-10 items-center gap-2.5 rounded-full bg-[#5865f2] px-5 text-[14px] font-medium text-white transition-[filter] hover:brightness-110"
    >
      <IconDiscord className="size-4 transition-transform duration-500 ease-out-expo group-hover:-rotate-12 group-hover:scale-110" />
      {children}
    </a>
  );
}

export function Locked({ email, children }: { email: string; children?: ReactNode }) {
  const steps = [
    { t: "Dołącz na nasz Discord", d: "Tam przyjmujemy płatności i odpowiadamy na pytania." },
    { t: "Wybierz i opłać pakiet", d: "Starter, Pro albo Network, miesięcznie albo lifetime." },
    { t: "Pakiet trafi na Twoje konto", d: `Podaj adres ${email}, a administrator przypisze go w kilka minut.` },
  ];
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className="card overflow-hidden p-6 sm:p-10"
    >
      <div className="relative mx-auto max-w-[560px] text-center">
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
          className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-white/[0.05] shadow-[0_0_0_1px_rgba(255,255,255,0.1)]"
        >
          <McItem name="key" className="size-8" />
        </motion.span>
        <h2 className="mt-6 text-[clamp(22px,2.6vw,30px)] font-medium tracking-[-0.03em]">{children ?? "Ta część odblokuje się z pakietem"}</h2>
        <p className="mt-2 text-[15px] text-muted">Pakiet kupujesz na Discordzie. Po przypisaniu do konta wszystko odblokuje się samo.</p>
      </div>
      <ol className="relative mx-auto mt-9 grid max-w-[760px] gap-3 sm:grid-cols-3">
        {steps.map((s, i) => (
          <motion.li
            key={s.t}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.2 + i * 0.08 }}
            className="rounded-2xl bg-white/[0.02] p-4 shadow-[0_0_0_1px_rgba(255,255,255,0.07)]"
          >
            <span className="flex size-6 items-center justify-center rounded-full font-mono text-[11.5px] shadow-[0_0_0_1px_rgba(255,255,255,0.18)]">{i + 1}</span>
            <div className="mt-3 text-[14px] font-medium">{s.t}</div>
            <div className="mt-1 text-[13px] leading-relaxed text-dim">{s.d}</div>
          </motion.li>
        ))}
      </ol>
      <div className="relative mt-8 flex justify-center">
        <DiscordButton />
      </div>
    </motion.div>
  );
}
