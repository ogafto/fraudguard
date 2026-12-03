import { CHECK_CATEGORIES } from "./checks";

export type CheckAction = "flag" | "kick" | "ban";
export type CheckSetting = { enabled: boolean; action: CheckAction; vl: number };
export type BanDuration = "1d" | "7d" | "30d" | "perm";

export type AnticheatMessages = {
  prefix: string;
  alertLine: string;
  verbFlag: string;
  verbKick: string;
  verbBan: string;
  teleportHint: string;
  banBroadcast: string;
  guiTitle: string;
};

export type AnticheatSettings = {
  checks: Record<string, CheckSetting>;
  alerts: { inGame: boolean; permission: string; minVl: number; discordWebhook: string };
  punish: { kickMessage: string; banMessage: string; banDuration: BanDuration; broadcast: boolean; kickCommand: string; banCommand: string };
  messages: AnticheatMessages;
  protect: { antiXray: boolean; oreAlerts: boolean };
  bypassPermission: string;
};

export const ACTION_LABEL: Record<CheckAction, string> = { flag: "Tylko alert", kick: "Kick", ban: "Ban" };
export const BAN_LABEL: Record<BanDuration, string> = { "1d": "1 dzień", "7d": "7 dni", "30d": "30 dni", perm: "Na zawsze" };

const ALL_CHECKS = CHECK_CATEGORIES.flatMap((c) => c.checks);

export function defaultSettings(): AnticheatSettings {
  return {
    checks: Object.fromEntries(
      ALL_CHECKS.map((c) => [c.name, { enabled: true, action: c.name === "X-Ray" ? "flag" : "kick", vl: 20 } satisfies CheckSetting]),
    ),
    alerts: { inGame: true, permission: "fraudguard.alerts", minVl: 5, discordWebhook: "" },
    punish: {
      kickMessage: "Zostałeś wyrzucony przez FraudGuard. Podejrzana aktywność: {check}.",
      banMessage: "Zostałeś zbanowany przez FraudGuard za {check}. Odwołanie na naszym Discordzie.",
      banDuration: "30d",
      broadcast: true,
      kickCommand: "kick {player} {reason}",
      banCommand: "tempban {player} {duration} {reason}",
    },
    messages: {
      prefix: "&8[&fFG&8] ",
      alertLine: "{prefix}&f{player} &7{action} &f{check} &8({type}) &7VL {vl}",
      verbFlag: "nie przeszedł",
      verbKick: "wyrzucony za",
      verbBan: "zbanowany za",
      teleportHint: "&eKliknij, aby się teleportować",
      banBroadcast: "&c{player} &7został usunięty z serwera za oszukiwanie.",
      guiTitle: "FraudGuard » {player}",
    },
    protect: { antiXray: true, oreAlerts: true },
    bypassPermission: "fraudguard.bypass",
  };
}

const clampInt = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const text = (v: unknown, max: number, fallback: string) => (typeof v === "string" ? v.slice(0, max) : fallback);

export function coerceSettings(input: unknown): AnticheatSettings {
  const base = defaultSettings();
  const src = (input && typeof input === "object" ? input : {}) as Partial<AnticheatSettings>;
  const checks = { ...base.checks };
  for (const name of Object.keys(checks)) {
    const c = (src.checks?.[name] ?? {}) as Partial<CheckSetting>;
    checks[name] = {
      enabled: typeof c.enabled === "boolean" ? c.enabled : checks[name].enabled,
      action: c.action === "flag" || c.action === "kick" || c.action === "ban" ? c.action : checks[name].action,
      vl: clampInt(c.vl, 1, 200, checks[name].vl),
    };
  }
  const a = (src.alerts ?? {}) as Partial<AnticheatSettings["alerts"]>;
  const p = (src.punish ?? {}) as Partial<AnticheatSettings["punish"]>;
  const m = (src.messages ?? {}) as Partial<AnticheatMessages>;
  const pr = (src.protect ?? {}) as Partial<AnticheatSettings["protect"]>;
  const webhook = text(a.discordWebhook, 300, "").trim();
  return {
    checks,
    alerts: {
      inGame: typeof a.inGame === "boolean" ? a.inGame : base.alerts.inGame,
      permission: text(a.permission, 80, base.alerts.permission).trim() || base.alerts.permission,
      minVl: clampInt(a.minVl, 1, 100, base.alerts.minVl),
      discordWebhook: /^https:\/\/(?:\w+\.)?discord(?:app)?\.com\/api\/webhooks\//.test(webhook) ? webhook : "",
    },
    punish: {
      kickMessage: text(p.kickMessage, 200, base.punish.kickMessage),
      banMessage: text(p.banMessage, 200, base.punish.banMessage),
      banDuration: p.banDuration && p.banDuration in BAN_LABEL ? p.banDuration : base.punish.banDuration,
      broadcast: typeof p.broadcast === "boolean" ? p.broadcast : base.punish.broadcast,
      kickCommand: text(p.kickCommand, 200, base.punish.kickCommand).replace(/^\//, "").trim() || base.punish.kickCommand,
      banCommand: text(p.banCommand, 200, base.punish.banCommand).replace(/^\//, "").trim() || base.punish.banCommand,
    },
    messages: {
      prefix: text(m.prefix, 60, base.messages.prefix),
      alertLine: text(m.alertLine, 200, base.messages.alertLine).trim() || base.messages.alertLine,
      verbFlag: text(m.verbFlag, 40, base.messages.verbFlag).trim() || base.messages.verbFlag,
      verbKick: text(m.verbKick, 40, base.messages.verbKick).trim() || base.messages.verbKick,
      verbBan: text(m.verbBan, 40, base.messages.verbBan).trim() || base.messages.verbBan,
      teleportHint: text(m.teleportHint, 80, base.messages.teleportHint),
      banBroadcast: text(m.banBroadcast, 160, base.messages.banBroadcast),
      guiTitle: text(m.guiTitle, 60, base.messages.guiTitle).trim() || base.messages.guiTitle,
    },
    protect: {
      antiXray: typeof pr.antiXray === "boolean" ? pr.antiXray : base.protect.antiXray,
      oreAlerts: typeof pr.oreAlerts === "boolean" ? pr.oreAlerts : base.protect.oreAlerts,
    },
    bypassPermission: text(src.bypassPermission, 80, base.bypassPermission).trim() || base.bypassPermission,
  };
}
