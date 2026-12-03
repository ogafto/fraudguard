import { json } from "@/lib/server/plugin-http";
import { currentSettings, serverFromRequest } from "@/lib/server/plugin";
import { codeBundle } from "@/lib/server/plugin-code";
import { licenseSig } from "@/lib/server/sign";

export async function GET(request: Request) {
  const server = await serverFromRequest(request);
  if (!server) return json({ error: "unauthorized" }, 401);
  const nonce = (new URL(request.url).searchParams.get("nonce") ?? "").slice(0, 64);
  const { version } = await currentSettings(server.id);
  const code = server.active ? await codeBundle(server.pluginVersion).then((b) => b.hash).catch(() => null) : null;
  return json({ active: server.active, settingsVersion: version, serverName: server.name, code, sig: licenseSig(nonce, server.id, server.active, version) });
}
