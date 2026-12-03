import "server-only";
import { createHash } from "node:crypto";
import type { AnticheatSettings } from "../anticheat";
import { getServerSettings, SERVER_NAME, serverLimit } from "./account";
import { randomToken, sha256 } from "./crypto";
import { db } from "./db";

const ONLINE_WINDOW = "3 minutes";

export type PluginServer = { id: string; userId: string; licenseId: string; pluginVersion: string; name: string };

export function settingsVersion(settings: AnticheatSettings) {
  return createHash("sha256").update(JSON.stringify(settings)).digest("hex").slice(0, 16);
}

type LicenseRow = { id: string; user_id: string | null; plan_id: string; plan_name: string; active: boolean; nick: string | null };

export type AuthOutcome =
  | { ok: true; token: string; settings: AnticheatSettings; version: string; plan: string; owner: string }
  | { ok: false; status: number; code: string; message: string };

export async function authenticateServer(input: {
  key: string;
  serverId: string;
  name: string;
  address: string;
  version: string;
  pluginVersion: string;
  maxPlayers: number;
}): Promise<AuthOutcome> {
  const [license] = await db<LicenseRow>(
    `select l.id, l.user_id, l.plan_id, l.plan_name,
            (l.status = 'active' and (l.expires_at is null or l.expires_at > now())) as active,
            u.nick
       from licenses l left join users u on u.id = l.user_id
      where upper(l.key) = upper($1)`,
    [input.key],
  );
  if (!license) return { ok: false, status: 401, code: "invalid_key", message: "Nieprawidłowy klucz licencji." };
  if (!license.active) return { ok: false, status: 402, code: "inactive", message: "Licencja wygasła albo została wstrzymana." };
  if (!license.user_id) return { ok: false, status: 403, code: "no_owner", message: "Licencja nie jest przypisana do konta na stronie." };

  const limit = serverLimit(license.plan_id);
  const [{ count }] = await db<{ count: number }>(
    `select count(*)::int as count from servers
      where license_id = $1 and id <> $2 and last_seen > now() - interval '${ONLINE_WINDOW}'`,
    [license.id, input.serverId],
  );
  if (count >= limit) {
    return { ok: false, status: 403, code: "server_limit", message: `Pakiet ${license.plan_name} pozwala na ${limit} ${limit === 1 ? "serwer" : "serwery"} naraz.` };
  }

  const [other] = await db<{ user_id: string }>(`select user_id from servers where id = $1`, [input.serverId]);
  if (other && other.user_id !== license.user_id) {
    return { ok: false, status: 409, code: "server_taken", message: "Ten serwer jest połączony z innym kontem." };
  }

  const token = randomToken();
  await db(
    `insert into servers (id, user_id, license_id, token_hash, name, address, version, plugin_version, max_players, last_seen)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())
     on conflict (id) do update set license_id = excluded.license_id, token_hash = excluded.token_hash, name = excluded.name,
       address = excluded.address, version = excluded.version, plugin_version = excluded.plugin_version,
       max_players = excluded.max_players, last_seen = now()`,
    [input.serverId, license.user_id, license.id, sha256(token), input.name, input.address, input.version, input.pluginVersion, input.maxPlayers],
  );
  const settings = await getServerSettings(input.serverId);
  return { ok: true, token, settings, version: settingsVersion(settings), plan: license.plan_name, owner: license.nick ?? "" };
}

export async function serverFromRequest(request: Request): Promise<(PluginServer & { active: boolean }) | null> {
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) return null;
  const [row] = await db<{ id: string; user_id: string; license_id: string; plugin_version: string; name: string; active: boolean }>(
    `select s.id, s.user_id, s.license_id, s.plugin_version, ${SERVER_NAME} as name,
            (l.status = 'active' and (l.expires_at is null or l.expires_at > now())) as active
       from servers s join licenses l on l.id = s.license_id
      where s.token_hash = $1`,
    [sha256(token)],
  );
  return row ? { id: row.id, userId: row.user_id, licenseId: row.license_id, pluginVersion: row.plugin_version, name: row.name, active: row.active } : null;
}

export async function heartbeat(server: PluginServer, input: { players: number; maxPlayers: number; tps: number; mspt: number }) {
  await db(`update servers set players = $2, max_players = $3, tps = $4, mspt = $5, last_seen = now() where id = $1`, [
    server.id,
    input.players,
    input.maxPlayers,
    input.tps,
    input.mspt,
  ]);
  return (await currentSettings(server.id)).version;
}

export type IncomingAlert = { player: string; uuid: string; check: string; type: string; vl: number; action: string; details: string };

export async function storeAlerts(server: PluginServer, alerts: IncomingAlert[]) {
  for (const a of alerts) {
    await db(
      `insert into alerts (id, user_id, server_id, player, uuid, check_name, check_type, vl, action, details)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [crypto.randomUUID(), server.userId, server.id, a.player, a.uuid, a.check, a.type, a.vl, a.action, a.details],
    );
  }
  await db(
    `delete from alerts where user_id = $1 and id in (
       select id from alerts where user_id = $1 order by created_at desc offset 5000)`,
    [server.userId],
  );
}

export async function currentSettings(serverId: string) {
  const settings = await getServerSettings(serverId);
  return { settings, version: settingsVersion(settings) };
}
