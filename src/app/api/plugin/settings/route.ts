import { json } from "@/lib/server/plugin-http";
import { currentSettings, serverFromRequest } from "@/lib/server/plugin";

export async function GET(request: Request) {
  const server = await serverFromRequest(request);
  if (!server) return json({ error: "unauthorized" }, 401);
  const { settings, version } = await currentSettings(server.id);
  return json({ active: server.active, settings, settingsVersion: version });
}
