export const ALERTS_PER_PAGE = 10;
export const REMOVED = "-";

export type AlertFilter = { q: string; action: string; check: string; server: string; page: number };

type Params = Record<string, string | string[] | undefined>;

export function parseAlertFilter(params: Params): AlertFilter {
  const get = (key: string) => (typeof params[key] === "string" ? params[key].slice(0, 64) : "");
  const page = Number.parseInt(get("strona"), 10);
  return { q: get("gracz").trim(), action: get("akcja"), check: get("check"), server: get("serwer"), page: page > 0 && page < 100000 ? page : 1 };
}

export const NO_FILTER: AlertFilter = { q: "", action: "", check: "", server: "", page: 1 };

export function alertsHref(f: AlertFilter) {
  const p = new URLSearchParams();
  if (f.q) p.set("gracz", f.q);
  if (f.action) p.set("akcja", f.action);
  if (f.check) p.set("check", f.check);
  if (f.server) p.set("serwer", f.server);
  if (f.page > 1) p.set("strona", String(f.page));
  const query = p.toString();
  return `/panel/alerty${query ? `?${query}` : ""}`;
}
