import { json } from "@/lib/server/plugin-http";
import { serverFromRequest } from "@/lib/server/plugin";
import { codeBundle } from "@/lib/server/plugin-code";

export async function GET(request: Request) {
  const server = await serverFromRequest(request);
  if (!server) return json({ error: "unauthorized" }, 401);
  if (!server.active) return json({ error: "inactive" }, 402);
  try {
    const { code, sig, hash } = await codeBundle(server.pluginVersion);
    return json({ code, sig, hash });
  } catch {
    return json({ error: "unavailable" }, 503);
  }
}
