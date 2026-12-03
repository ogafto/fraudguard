"use client";

import { AlertRow } from "@/components/dash/client/alerts";
import { ServerCard } from "@/components/dash/client/server-card";
import { Block } from "@/components/dash/ui";
import { useDemoAlerts, useDemoServers } from "@/components/panel-preview";

export default function Zrzut() {
  const servers = useDemoServers();
  const alerts = useDemoAlerts(4);
  return (
    <div id="zrzut" inert className="grid w-[640px] gap-4">
      <ServerCard s={servers[0]} />
      <Block title="Alerty" pad={false}>
        <ul className="@container divide-y divide-line">
          {alerts.map((a) => (
            <li key={a.id}>
              <AlertRow a={a} realSkin={false} />
            </li>
          ))}
        </ul>
      </Block>
    </div>
  );
}
