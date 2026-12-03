import { body, json, num, str } from "@/lib/server/plugin-http";
import { authenticateServer } from "@/lib/server/plugin";
import { licenseSig } from "@/lib/server/sign";

export async function POST(request: Request) {
  const data = await body(request);
  if (!data) return json({ error: "bad_request", message: "Nieprawidłowe dane." }, 400);
  const key = str(data.key, 64);
  const serverId = str(data.serverId, 64);
  const nonce = str(data.nonce, 64);
  if (!key || !/^[A-Za-z0-9-]{8,64}$/.test(serverId)) return json({ error: "bad_request", message: "Brak klucza albo identyfikatora serwera." }, 400);
  const res = await authenticateServer({
    key,
    serverId,
    name: str(data.name, 64),
    address: str(data.address, 128),
    version: str(data.version, 64),
    pluginVersion: str(data.pluginVersion, 32),
    maxPlayers: Math.round(num(data.maxPlayers, 0, 100000)),
  });
  if (!res.ok) return json({ error: res.code, message: res.message }, res.status);
  return json({
    token: res.token,
    settings: res.settings,
    settingsVersion: res.version,
    plan: res.plan,
    owner: res.owner,
    sig: licenseSig(nonce, serverId, true, res.version),
  });
}
