import type { Metadata } from "next";
import { ClientServers } from "@/components/dash/client/servers";
import { listAccountLicenses, listServers } from "@/lib/server/account";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Serwery | FraudGuard" };

export default async function Page() {
  const user = await requireUser();
  const [licenses, servers] = await Promise.all([listAccountLicenses(user.id), listServers(user.id)]);
  const limits = licenses.filter((l) => l.active).map((l) => l.maxServers);
  const maxServers = limits.includes(null) ? null : limits.reduce<number>((a, b) => a + (b ?? 0), 0);
  return <ClientServers email={user.email} locked={limits.length === 0} maxServers={maxServers} servers={servers} />;
}
