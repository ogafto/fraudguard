import { body, json, num, str } from "@/lib/server/plugin-http";
import { heartbeat, serverFromRequest } from "@/lib/server/plugin";
import { licenseSig } from "@/lib/server/sign";

export async function POST(request: Request) {
  const server = await serverFromRequest(request);
  if (!server) return json({ error: "unauthorized" }, 401);
  const data = (await body(request)) ?? {};
  const nonce = str(data.nonce, 64);
  const version = await heartbeat(server, {
    players: Math.round(num(data.players, 0, 100000)),
    maxPlayers: Math.round(num(data.maxPlayers, 0, 100000)),
    tps: num(data.tps, 0, 20),
    mspt: num(data.mspt, 0, 10000),
  });
  return json({ active: server.active, settingsVersion: version, sig: licenseSig(nonce, server.id, server.active, version) });
}
