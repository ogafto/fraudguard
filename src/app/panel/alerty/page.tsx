import type { Metadata } from "next";
import { ClientAlerts } from "@/components/dash/client/alerts";
import { parseAlertFilter } from "@/lib/alerts";
import { alertFacets, alertSummary, listAccountLicenses, listAlerts, listServers } from "@/lib/server/account";
import { requireUser } from "@/lib/server/session";

export const metadata: Metadata = { title: "Alerty | FraudGuard" };

export default async function Page({ searchParams }: PageProps<"/panel/alerty">) {
  const user = await requireUser();
  const filter = parseAlertFilter(await searchParams);
  const [licenses, alerts, facets, servers, summary] = await Promise.all([listAccountLicenses(user.id), listAlerts(user.id, filter), alertFacets(user.id), listServers(user.id), alertSummary(user.id, filter.server)]);
  return <ClientAlerts email={user.email} locked={!licenses.some((l) => l.active)} filter={{ ...filter, page: alerts.page }} alerts={alerts} facets={facets} servers={servers} summary={summary} />;
}
