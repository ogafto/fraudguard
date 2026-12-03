"use client";

import { AnimatePresence } from "motion/react";
import type { AccountServer } from "@/lib/server/account";
import { PageHeader } from "../ui";
import { Locked, NoServers, useAutoRefresh } from "./common";
import { ServerCard } from "./server-card";

export function ClientServers({ email, locked, maxServers, servers }: { email: string; locked: boolean; maxServers: number | null; servers: AccountServer[] }) {
  useAutoRefresh(locked ? null : servers.length === 0 ? 5000 : 30000);

  if (locked) {
    return (
      <>
        <PageHeader title="Serwery" desc="Serwery, na których działa FraudGuard z Twoim kluczem." />
        <Locked email={email}>Serwery pojawią się po aktywacji pakietu</Locked>
      </>
    );
  }
  const online = servers.filter((s) => s.online).length;
  return (
    <>
      <PageHeader title="Serwery" desc={maxServers === null ? `${online} online, bez limitu serwerów w pakiecie.` : `Zajęte miejsca w pakiecie: ${online} z ${maxServers}. Liczą się tylko serwery online.`} />
      {servers.length === 0 ? (
        <NoServers />
      ) : (
        <div className="grid gap-4">
          <AnimatePresence initial={false}>
            {servers.map((s, i) => (
              <ServerCard key={s.id} s={s} index={i} />
            ))}
          </AnimatePresence>
        </div>
      )}
    </>
  );
}
