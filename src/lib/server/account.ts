import "server-only";
import { coerceSettings, type AnticheatSettings } from "../anticheat";
import type { AlertFilter } from "../alerts";
import { ALERTS_PER_PAGE, REMOVED } from "../alerts";
import { db } from "./db";

const ms = (col: string) => `(extract(epoch from ${col}) * 1000)::float8`;

export type AccountLicense = {
  id: string;
  key: string;
  planName: string;
  billing: "monthly" | "lifetime";
  status: "active" | "suspended";
  expiresAt: number | null;
  createdAt: number;
  active: boolean;
  maxServers: number | null;
};

export type Release = { id: string; version: string; notes: string; createdAt: number };

export const serverLimit = (planId: string) => ({ starter: 1, pro: 3, network: Number.POSITIVE_INFINITY })[planId] ?? 1;

export async function listAccountLicenses(userId: string): Promise<AccountLicense[]> {
  const rows = await db<AccountLicense & { planId: string }>(
    `select id, key, plan_id as "planId", plan_name as "planName", billing, status,
            case when expires_at is null then null else ${ms("expires_at")} end as "expiresAt",
            ${ms("created_at")} as "createdAt",
            (status = 'active' and (expires_at is null or expires_at > now())) as active
       from licenses where user_id = $1
      order by active desc, created_at desc`,
    [userId],
  );
  return rows.map(({ planId, ...l }) => ({ ...l, maxServers: Number.isFinite(serverLimit(planId)) ? serverLimit(planId) : null }));
}

const parseSettings = (data: unknown) => coerceSettings(typeof data === "string" ? JSON.parse(data) : data);

export const SERVER_NAME = "coalesce(nullif(s.label, ''), nullif(s.name, ''), 'Serwer')";

export async function getServerSettings(serverId: string): Promise<AnticheatSettings> {
  const [row] = await db<{ data: unknown }>(
    `select coalesce(s.settings, d.data) as data
       from servers s left join anticheat_settings d on d.user_id = s.user_id
      where s.id = $1`,
    [serverId],
  );
  return parseSettings(row?.data);
}

export async function saveServerSettings(userId: string, id: string, data: AnticheatSettings) {
  const rows = await db(`update servers set settings = $3::jsonb where id = $1 and user_id = $2 returning id`, [id, userId, JSON.stringify(data)]);
  return rows.length > 0;
}

export async function renameServer(userId: string, id: string, label: string) {
  const rows = await db(`update servers set label = $3 where id = $1 and user_id = $2 returning id`, [id, userId, label]);
  return rows.length > 0;
}

export async function listReleases(limit = 50): Promise<Release[]> {
  return db<Release>(`select id, version, notes, ${ms("created_at")} as "createdAt" from releases order by created_at desc limit $1`, [limit]);
}

export async function addRelease(input: { version: string; notes: string }) {
  await db(`insert into releases (id, version, notes, url) values ($1, $2, $3, '')`, [crypto.randomUUID(), input.version, input.notes]);
}

export async function deleteRelease(id: string) {
  await db(`delete from release_chunks where upload in (select f.upload from release_files f join releases r on r.version = f.version where r.id = $1)`, [id]);
  await db(`delete from releases where id = $1`, [id]);
}

export type AccountServer = {
  id: string;
  name: string;
  address: string;
  version: string;
  pluginVersion: string;
  players: number;
  maxPlayers: number;
  tps: number;
  mspt: number;
  lastSeen: number;
  online: boolean;
  licenseId: string;
};

export async function listServers(userId: string): Promise<AccountServer[]> {
  return db<AccountServer>(
    `select s.id, ${SERVER_NAME} as name, s.address, s.version, s.plugin_version as "pluginVersion", s.players, s.max_players as "maxPlayers", s.tps, s.mspt,
            ${ms("s.last_seen")} as "lastSeen", (s.last_seen > now() - interval '3 minutes') as online,
            s.license_id as "licenseId"
       from servers s where s.user_id = $1 order by online desc, lower(${SERVER_NAME}), s.created_at`,
    [userId],
  );
}

export async function removeServer(userId: string, id: string) {
  await db(`delete from servers where id = $1 and user_id = $2`, [id, userId]);
}

export type AccountAlert = { id: string; player: string; check: string; type: string; vl: number; action: string; details: string; server: string | null; createdAt: number };

export async function listAlerts(userId: string, f: AlertFilter) {
  const where = `where a.user_id = $1
                   and ($2::text = '' or strpos(lower(a.player), lower($2::text)) > 0)
                   and ($3::text = '' or a.action = $3::text)
                   and ($4::text = '' or a.check_name = $4::text)
                   and ($5::text = '' or coalesce(a.server_id, '${REMOVED}') = $5::text)`;
  const params = [userId, f.q, f.action, f.check, f.server];
  const [{ total }] = await db<{ total: number }>(`select count(*)::int as total from alerts a ${where}`, params);
  const pages = Math.max(1, Math.ceil(total / ALERTS_PER_PAGE));
  const page = Math.min(f.page, pages);
  const rows = await db<AccountAlert>(
    `select a.id, a.player, a.check_name as "check", a.check_type as "type", a.vl, a.action, a.details,
            case when s.id is null then null else ${SERVER_NAME} end as server, ${ms("a.created_at")} as "createdAt"
       from alerts a left join servers s on s.id = a.server_id ${where}
      order by a.created_at desc, a.id limit ${ALERTS_PER_PAGE} offset $6::int`,
    [...params, (page - 1) * ALERTS_PER_PAGE],
  );
  return { rows, page, pages };
}

export async function alertFacets(userId: string) {
  const [checks, servers] = await Promise.all([
    db<{ name: string }>(`select distinct check_name as name from alerts where user_id = $1 order by 1`, [userId]),
    db<{ id: string; count: number }>(`select coalesce(server_id, '${REMOVED}') as id, count(*)::int as count from alerts where user_id = $1 group by 1`, [userId]),
  ]);
  return { checks: checks.map((c) => c.name), counts: Object.fromEntries(servers.map((s) => [s.id, s.count])) };
}

export async function alertSummary(userId: string, server: string) {
  const [row] = await db<{ day: number; bans: number; kicks: number }>(
    `select count(*)::int as day,
            count(*) filter (where action = 'ban')::int as bans,
            count(*) filter (where action = 'kick')::int as kicks
       from alerts where user_id = $1 and created_at > now() - interval '24 hours'
        and ($2::text = '' or coalesce(server_id, '${REMOVED}') = $2::text)`,
    [userId, server],
  );
  return row ?? { day: 0, bans: 0, kicks: 0 };
}
