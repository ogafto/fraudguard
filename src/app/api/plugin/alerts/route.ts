import { body, json, num, str } from "@/lib/server/plugin-http";
import { serverFromRequest, storeAlerts } from "@/lib/server/plugin";

export async function POST(request: Request) {
  const server = await serverFromRequest(request);
  if (!server) return json({ error: "unauthorized" }, 401);
  const data = await body(request);
  const list = Array.isArray(data?.alerts) ? data.alerts.slice(0, 200) : [];
  const alerts = list
    .filter((a): a is Record<string, unknown> => !!a && typeof a === "object")
    .map((a) => ({
      player: str(a.player, 16),
      uuid: str(a.uuid, 36),
      check: str(a.check, 32),
      type: str(a.type, 8),
      vl: Math.round(num(a.vl, 0, 100000)),
      action: ["flag", "kick", "ban"].includes(String(a.action)) ? String(a.action) : "flag",
      details: str(a.details, 300),
    }))
    .filter((a) => a.player && a.check);
  await storeAlerts(server, alerts);
  return json({ stored: alerts.length });
}
