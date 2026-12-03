import { listAccountLicenses, listReleases } from "@/lib/server/account";
import { jarBytes } from "@/lib/server/plugin-code";
import { json } from "@/lib/server/plugin-http";
import { getCurrentUser } from "@/lib/server/session";

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.redirect(new URL("/logowanie", request.url), 303);
  if (user.role !== "admin" && !(await listAccountLicenses(user.id)).some((l) => l.active)) {
    return json({ error: "no_license", message: "Plugin pobierzesz po aktywacji pakietu." }, 403);
  }
  const [release] = await listReleases(1);
  if (!release) return json({ error: "no_release", message: "Nie ma jeszcze wersji do pobrania." }, 404);
  try {
    const jar = new Blob([new Uint8Array(await jarBytes(release.version))]);
    return new Response(jar.stream(), {
      headers: {
        "Content-Type": "application/java-archive",
        "Content-Length": String(jar.size),
        "Content-Disposition": `attachment; filename="FraudGuard-${release.version}.jar"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return json({ error: "unavailable", message: "Plik tej wersji jest niedostępny. Napisz do nas na Discordzie." }, 503);
  }
}
