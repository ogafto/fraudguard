"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { NO_FILTER } from "@/lib/alerts";
import type { AccountAlert, AccountServer } from "@/lib/server/account";
import { ClientAlerts } from "./dash/client/alerts";
import { Sidebar, TopBar, type DashUser } from "./dash/shell";

const USER: DashUser = { nick: "aftoxd", email: "", role: "client", plan: "Pro" };

const SERVERS = [
  { id: "demo-1", name: "BoxPvP", address: "25565", version: "1.21.11", pluginVersion: "1.1.1", players: 86, maxPlayers: 200, tps: 20, mspt: 12.4, online: true, licenseId: "demo" },
  { id: "demo-2", name: "Survival", address: "25566", version: "1.21.11", pluginVersion: "1.1.1", players: 54, maxPlayers: 150, tps: 19.9, mspt: 18.2, online: true, licenseId: "demo" },
];

const ALERTS = [
  { player: "Dr34mer", check: "Reach", type: "A", vl: 6, action: "flag", server: "BoxPvP", details: "dystans 4.216, zasięg 3.000, ping 48 ms" },
  { player: "lagswitch", check: "Fly", type: "A", vl: 20, action: "ban", server: "Survival", details: "dy 0.600, przewidziane 0.510, w powietrzu 37 ticków" },
  { player: "BlockBreaker", check: "FastClimb", type: "A", vl: 3, action: "flag", server: "Survival", details: "wspinanie 0.333/tick, limit 0.210" },
  { player: "Sweaty_Tryhard", check: "Prediction", type: "A", vl: 12, action: "kick", server: "BoxPvP", details: "ruch niemożliwy w grze, odchylenie 0.200 bloku" },
  { player: "Herobrine404", check: "BadPackets", type: "B", vl: 5, action: "flag", server: "Survival", details: "nieprawidłowa pozycja" },
  { player: "Notch_Fan99", check: "Reach", type: "A", vl: 9, action: "flag", server: "BoxPvP", details: "dystans 3.842, zasięg 3.000, ping 31 ms" },
  { player: "mlg_water", check: "Fly", type: "B", vl: 14, action: "kick", server: "Survival", details: "dy 0.420, przewidziane 0.333, w powietrzu 21 ticków" },
];

const EVERY = 2800;
const PAGE = "/panel/alerty";
const WIDTH = 1120;

export function useDemoServers(): AccountServer[] {
  const [seen] = useState(() => Date.now() - 6000);
  return SERVERS.map((s) => ({ ...s, lastSeen: seen }));
}

export function useDemoAlerts(rows: number): AccountAlert[] {
  const [start] = useState(() => Date.now());
  const [last, setLast] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setLast((n) => n + 1), EVERY);
    return () => clearInterval(id);
  }, []);
  return Array.from({ length: rows }, (_, i) => {
    const n = last - i;
    return { ...ALERTS[((n % ALERTS.length) + ALERTS.length) % ALERTS.length], id: String(n), createdAt: start + n * EVERY };
  });
}

function Scaled({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useEffect(() => {
    if (!outer.current) return;
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / WIDTH));
    ro.observe(outer.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} inert className="select-none">
      <div className="origin-top-left" style={{ width: WIDTH, transform: `scale(${k})`, visibility: k ? "visible" : "hidden" }}>
        {children}
      </div>
    </div>
  );
}

function Alerts() {
  const servers = useDemoServers();
  return (
    <ClientAlerts
      email={USER.email}
      locked={false}
      filter={NO_FILTER}
      alerts={{ rows: useDemoAlerts(10), pages: 1 }}
      facets={{ checks: ["Reach"], counts: { "demo-1": 318, "demo-2": 158 } }}
      servers={servers}
      summary={{ day: 112, kicks: 9, bans: 4 }}
      realSkins={false}
    />
  );
}

export function PanelPreview() {
  return (
    <Scaled>
      <div className="rounded-[22px] bg-white/[0.03] p-2.5 shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_50px_120px_-30px_rgba(0,0,0,0.9)]">
        <div className="flex overflow-hidden rounded-[14px] bg-bg shadow-[0_0_0_1px_rgba(255,255,255,0.07)]">
          <div className="w-[248px] shrink-0 border-r border-line bg-[#0a0b0c]">
            <Sidebar variant="client" user={USER} path={PAGE} />
          </div>
          <div className="min-w-0 flex-1">
            <TopBar variant="client" user={USER} path={PAGE} />
            <div className="px-8 pb-16 pt-8">
              <Alerts />
            </div>
          </div>
        </div>
      </div>
    </Scaled>
  );
}
