import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ClientChecks } from "@/components/dash/client/checks";
import { getServerSettings, listAccountLicenses, listServers } from "@/lib/server/account";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Ustawienia anticheata | FraudGuard" };

export default async function Page({ params }: PageProps<"/panel/serwery/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  const [licenses, servers] = await Promise.all([listAccountLicenses(user.id), listServers(user.id)]);
  const server = servers.find((s) => s.id === id);
  if (!licenses.some((l) => l.active)) redirect("/panel");
  if (!server) redirect("/panel/serwery");
  return <ClientChecks key={server.id} server={server} servers={servers} initial={await getServerSettings(server.id)} />;
}
