import type { Metadata } from "next";
import { ClientOverview } from "@/components/dash/client/overview";
import { listAccountLicenses, listReleases, listServers } from "@/lib/server/account";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Kokpit | FraudGuard" };

export default async function Page() {
  const user = await requireUser();
  const [licenses, releases, servers] = await Promise.all([listAccountLicenses(user.id), listReleases(1), listServers(user.id)]);
  return <ClientOverview nick={user.nick} email={user.email} licenses={licenses.filter((l) => l.active)} release={releases[0] ?? null} servers={servers} />;
}
