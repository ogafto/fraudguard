"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ServerCard } from "../dash/client/server-card";
import { useDemoServers } from "../panel-preview";
import { LogoMark } from "../logo";
import { McHead } from "../mc-head";
import { McItem, McText, type SpriteName } from "../mc-ui";
import { EASE } from "../ui";

export type DemoProps = { t: number };

function useFit(w: number, h: number, max: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(2);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const fit = Math.min(e.contentRect.width / w, e.contentRect.height / h);
      setS(Math.max(1, Math.min(max, Math.floor(fit * 2) / 2)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h, max]);
  return [ref, s] as const;
}

function FitBox({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const update = () => setK(Math.min(1, o.clientHeight / i.offsetHeight, o.clientWidth / i.offsetWidth));
    const ro = new ResizeObserver(update);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="flex h-full w-full items-center justify-center">
      <div ref={inner} className="w-full max-w-[600px] shrink-0" style={{ transform: `scale(${k})` }}>
        {children}
      </div>
    </div>
  );
}

const pixel: CSSProperties = { imageRendering: "pixelated" };

function Stack({ item, x, y, s, count }: { item: SpriteName; x: number; y: number; s: number; count?: number }) {
  return (
    <div className="absolute" style={{ left: x * s, top: y * s, width: 16 * s, height: 16 * s }}>
      <McItem name={item} head="aftoxd" className="size-full" />
      {count && (
        <span className="absolute -right-[0.15em] bottom-0 leading-none" style={{ fontSize: 8 * s }}>
          <McText>{String(count)}</McText>
        </span>
      )}
    </div>
  );
}

function Cursor({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 18" className={`h-[22px] w-[15px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] ${className ?? ""}`} aria-hidden>
      <path d="M1 1v14l3.6-3.4 2.6 5.6 2.2-1-2.6-5.4H12L1 1Z" fill="#fff" stroke="#000" strokeWidth="1" strokeLinejoin="round" />
    </svg>
  );
}

function Tooltip({ lines, size = 15, className, style }: { lines: string[]; size?: number | string; className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`pointer-events-none whitespace-pre ${className ?? ""}`}
      style={{
        fontSize: size,
        lineHeight: 1.25,
        padding: "0.25em 0.45em 0.3em",
        background: "rgba(16,0,16,0.94)",
        boxShadow: "0 0 0 0.125em rgba(16,0,16,0.94), inset 0 0 0 0.125em rgba(80,0,255,0.32)",
        ...style,
      }}
    >
      {lines.map((l, i) => (
        <div key={i} style={{ marginBottom: i === 0 && lines.length > 1 ? "0.2em" : undefined }}>
          {l ? <McText>{l}</McText> : <br />}
        </div>
      ))}
    </div>
  );
}

function Crosshair() {
  return (
    <img src="/mc/gui/crosshair.png" alt="" className="pointer-events-none absolute left-1/2 top-[30%] size-[30px] -translate-x-1/2 -translate-y-1/2 opacity-70" style={pixel} />
  );
}

function ChatLine({ text, className }: { text: string; className?: string }) {
  return (
    <div className={`relative whitespace-pre-wrap bg-black/50 px-[0.5em] py-[0.0625em] text-[10px] leading-[1.125] sm:text-[12px] lg:text-[16px] ${className ?? ""}`}>
      {!text.startsWith("§f<") && <span className="absolute inset-y-0 left-0 w-[0.25em] bg-[#d0d0d0]" />}
      <McText>{text}</McText>
    </div>
  );
}

const HOTBAR: { item: SpriteName; count?: number }[] = [
  { item: "sword" },
  { item: "bow" },
  { item: "pickaxe" },
  { item: "apple", count: 12 },
  { item: "pearl", count: 16 },
  { item: "beef", count: 32 },
  { item: "arrow", count: 64 },
  { item: "totem" },
  { item: "spyglass" },
];

function Hud() {
  const [ref, s] = useFit(182, 40, 2.5);
  const bg = (url: string, w: number, h: number, x = 0, y = 0): CSSProperties => ({
    ...pixel,
    position: "absolute",
    left: x * s,
    top: y * s,
    width: w * s,
    height: h * s,
    backgroundImage: `url(${url})`,
    backgroundSize: "100% 100%",
  });
  return (
    <div ref={ref} className="flex h-[100px] w-full items-end justify-center">
      <div className="relative" style={{ width: 182 * s, height: 40 * s }}>
        {Array.from({ length: 10 }, (_, i) => (
          <div key={`h${i}`}>
            <div style={bg("/mc/gui/heart_container.png", 9, 9, i * 8)} />
            {i < 9 && <div style={bg(i === 8 ? "/mc/gui/heart_half.png" : "/mc/gui/heart_full.png", 9, 9, i * 8)} />}
          </div>
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <div key={`f${i}`} style={bg(i === 9 ? "/mc/gui/food_empty.png" : "/mc/gui/food_full.png", 9, 9, 173 - i * 8)} />
        ))}
        <div style={bg("/mc/gui/experience_bar_background.png", 182, 5, 0, 11)} />
        <div style={{ ...bg("/mc/gui/experience_bar_progress.png", 182, 5, 0, 11), clipPath: "inset(0 38% 0 0)" }} />
        <span className="absolute -translate-x-1/2 leading-none" style={{ left: 91 * s, top: 4.5 * s, fontSize: 8 * s }}>
          <span className="font-pixel text-[#80ff20] [text-shadow:0.125em_0_0_#000,-0.125em_0_0_#000,0_0.125em_0_#000,0_-0.125em_0_#000]">27</span>
        </span>
        <div style={bg("/mc/gui/hotbar.png", 182, 22, 0, 18)} />
        <div style={bg("/mc/gui/hotbar_selection.png", 24, 23, -1, 17)} />
        {HOTBAR.map((h, i) => (
          <Stack key={i} item={h.item} count={h.count} x={3 + i * 20} y={21} s={s} />
        ))}
      </div>
    </div>
  );
}

const ALERT_CHAT: { at: number; text: string }[] = [
  { at: 0, text: "§f<Steve> ktoś widział aftoxd na arenie?" },
  { at: 700, text: "§8[§fFG§8] §faftoxd §7nie przeszedł §fReach §8(A) §7VL §e5" },
  { at: 2000, text: "§f<Alex> bije mnie przez pół mapy xd" },
  { at: 2800, text: "§8[§fFG§8] §faftoxd §7nie przeszedł §fKillAura §8(C) §7VL §e8" },
  { at: 3600, text: "§8[§fFG§8] §faftoxd §7nie przeszedł §fKillAura §8(C) §7VL §614" },
  { at: 6900, text: "§8[§fFG§8] §7Teleportowano do §faftoxd§7." },
];

export function AlertsDemo({ t }: DemoProps) {
  const lines = ALERT_CHAT.filter((l) => t >= l.at);
  const hover = t > 4600 && t < 6700;

  return (
    <div className="flex h-full flex-col justify-end">
      <Crosshair />
      <div className="relative w-full max-w-[600px]">
        <AnimatePresence initial={false}>
          {lines.map((l, i) => {
            const target = i === 4;
            return (
              <motion.div key={l.text} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: EASE }} className="relative">
                <ChatLine text={l.text} />
                {target && (
                  <AnimatePresence>
                    {hover && (
                      <motion.div
                        initial={{ opacity: 0, x: 40, y: 30 }}
                        animate={{ opacity: 1, x: 0, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.7, ease: EASE }}
                        className="absolute left-[36%] top-[55%] z-10"
                      >
                        <Cursor />
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.15 }} className="absolute bottom-full left-4 mb-[-4px]">
                          <Tooltip
                            lines={["§faftoxd", "§7Check: §fKillAura (C)", "§7VL: §614  §7Ping: §f38 ms", "§8cel poza polem widzenia, kąt 97°", "", "§eKliknij, aby się teleportować"]}
                            size="clamp(8px, 2vw, 12px)"
                          />
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
      <div className="mt-4">
        <Hud />
      </div>
    </div>
  );
}

const SUBS = ["alerts", "ban", "gui", "reload", "status", "tp"];

const RUNS: { cmd: string; start: number; enter: number; out: string[] }[] = [
  {
    cmd: "/fg status",
    start: 400,
    enter: 2000,
    out: ["§f§lFRAUD§7§lGUARD §8» §7status serwera", "  §a✔ §fLicencja aktywna §8· §f§lPRO", "  §a✔ §f41 §7checków chroni serwer", "  §7⟳ Synchronizacja §f9 s §7temu"],
  },
  {
    cmd: "/fg ban aftoxd KillAura",
    start: 4700,
    enter: 6600,
    out: ["§8[§fFG§8] §caftoxd §7został usunięty z serwera za oszukiwanie.", "§8[§fFG§8] §7Zbanowano §faftoxd§7."],
  },
];

export function CommandDemo({ t }: DemoProps) {
  const run = [...RUNS].reverse().find((r) => t >= r.start) ?? RUNS[0];
  const typed = t < run.enter ? run.cmd.slice(0, Math.max(0, Math.floor((t - run.start) / 55))) : "";
  const out = RUNS.filter((r) => t >= r.enter + 150).flatMap((r) => r.out.map((o, k) => ({ o, k, key: r.cmd + k, at: r.enter + 150 + k * 90 })));
  const shown = out.filter((l) => t >= l.at).slice(-8);

  const sub = typed.startsWith("/fg ") ? typed.slice(4) : null;
  const suggestions = sub !== null && !sub.includes(" ") ? SUBS.filter((x) => x.startsWith(sub)) : [];

  return (
    <div className="flex h-full flex-col justify-end">
      <Crosshair />
      <div className="w-full max-w-[600px]">
        <AnimatePresence initial={false}>
          {shown.map((l) => (
            <motion.div key={l.key} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3, ease: EASE }}>
              <ChatLine text={l.o} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="mt-3">
        <Hud />
      </div>
      <div className="relative mt-3">
        <AnimatePresence>
          {suggestions.length > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.1 }} className="absolute bottom-full left-[2.625em] mb-1 bg-black/80 px-1.5 py-1 text-[12px] leading-[1.5] lg:text-[16px]">
              {suggestions.map((x, i) => (
                <div key={x} className="font-pixel" style={{ color: i === 0 ? "#FFFF55" : "#AAAAAA" }}>
                  {x}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        <div className="flex h-[26px] items-center whitespace-pre bg-black/50 px-1.5 text-[12px] sm:h-[30px] lg:text-[16px]">
          {typed ? <McText>{typed.replace(/^(\/\w* ?)/, "§7$1§b")}</McText> : null}
          {typed && sub !== null && suggestions[0] && sub.length > 0 && (
            <span className="font-pixel text-[#555555]">{suggestions[0].slice(sub.length)}</span>
          )}
          <span className="animate-blink font-pixel text-white">_</span>
        </div>
      </div>
    </div>
  );
}

const GUI: { slot: number; item: SpriteName; glint?: boolean; lines: string[] }[] = [
  {
    slot: 2,
    item: "head",
    lines: [
      "§f§laftoxd",
      "§8Gracz online",
      "",
      "§7Ping       §a38 ms",
      "§7Klient     §fVanilla",
      "§7Wersja     §f1.21.11",
      "§7Na serwerze §f2 h 14 min",
      "",
      "§7Ryzyko §cwysokie",
      "§c▮▮▮▮▮▮▮§8▮▮▮ §825 VL",
      "§8• §7KillAura §614",
      "§8• §7Reach §e8",
      "§8• §7Criticals §e3",
    ],
  },
  {
    slot: 0,
    item: "book",
    glint: true,
    lines: [
      "§e§lHistoria flag",
      "§84 flag w tej sesji",
      "",
      "§8• §fKillAura §8C §6VL 14 §812 s temu",
      "§8• §fReach §8A §eVL 8 §840 s temu",
      "§8• §fKillAura §8C §eVL 8 §81 min temu",
      "§8• §fCriticals §8A §eVL 3 §82 min temu",
      "",
      "§e▶ Kliknij, aby otworzyć",
    ],
  },
  { slot: 1, item: "pearl", lines: ["§f§lTeleport", "§8Do gracza aftoxd", "", "§7Przenosi Cię prosto do niego.", "", "§f▶ Kliknij"] },
  { slot: 3, item: "axe", lines: ["§c§lZbanuj", "§8Komenda z panelu", "", "§7Wykona §f/tempban aftoxd 30d ...", "", "§c▶ Kliknij dwa razy"] },
  { slot: 3, item: "tnt", glint: true, lines: ["§c§lPotwierdź ban", "§8Masz 5 sekund", "", "§7Wykona §f/tempban aftoxd 30d ...", "", "§c▶ Kliknij jeszcze raz"] },
  { slot: 4, item: "barrier", lines: ["§7Zamknij", "§8Zamyka menu"] },
];
const CONFIRM = 4;

function Glint({ src }: { src: string }) {
  return (
    <span
      className="absolute inset-0 animate-[glint_6s_linear_infinite] bg-[url(/mc/gui/glint.png)] bg-[length:400%] opacity-60 mix-blend-screen"
      style={{ ...pixel, maskImage: `url(${src})`, maskSize: "100% 100%", WebkitMaskImage: `url(${src})`, WebkitMaskSize: "100% 100%" }}
    />
  );
}

export function GuiDemo({ t }: DemoProps) {
  const [ref, s] = useFit(176, 133, 3);
  const [manual, setManual] = useState<number | null>(null);
  const auto = Math.min(CONFIRM, Math.floor(Math.max(0, t - 300) / 1800));
  const cur = manual ?? auto;
  const it = GUI[cur];
  const x = (slot: number) => 44 + slot * 18;
  const label = { fontSize: 8 * s, lineHeight: 1, color: "#404040" } as const;

  return (
    <div ref={ref} className="flex h-full items-center justify-center" onPointerLeave={() => setManual(null)}>
      <div className="relative drop-shadow-[0_40px_60px_rgba(0,0,0,0.8)]" style={{ width: 176 * s, height: 133 * s }}>
        <div className="absolute inset-0" style={{ ...pixel, backgroundImage: "url(/mc/gui/hopper.png)", backgroundSize: `${256 * s}px` }} />
        <span className="absolute font-pixel" style={{ ...label, left: 8 * s, top: 6 * s }}>
          FraudGuard » aftoxd
        </span>
        <span className="absolute font-pixel" style={{ ...label, left: 8 * s, top: 39 * s }}>
          Ekwipunek
        </span>

        {GUI.map((g, i) => {
          if (g.slot === GUI[CONFIRM].slot && (i === CONFIRM) !== (cur === CONFIRM)) return null;
          return (
            <div key={g.item} onPointerEnter={() => setManual(i)} onClick={() => g.item === "axe" && setManual(CONFIRM)} className="absolute" style={{ left: x(g.slot) * s, top: 20 * s, width: 16 * s, height: 16 * s }}>
              <McItem name={g.item} head="aftoxd" className="size-full" />
              {g.glint && <Glint src={`/mc/item/${g.item}.png`} />}
              {i === cur && <span className="absolute inset-0 bg-white/50" />}
            </div>
          );
        })}
        {HOTBAR.map((h, i) => (
          <Stack key={i} item={h.item} count={h.count} x={8 + i * 18} y={109} s={s} />
        ))}

        <motion.div
          className="pointer-events-none absolute z-10"
          animate={{ left: (x(it.slot) + 11) * s, top: 29 * s }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
        >
          <Cursor />
          <div className={`absolute top-0 ${it.slot > 2 ? "right-4" : "left-6"}`}>
            <Tooltip lines={it.lines} size={s >= 2 ? 12 : 8} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

const EVENTS = [
  { at: 300, time: "21:42", title: "Nowa flaga", color: "#fee75c", check: "Reach (A)", vl: 5 },
  { at: 1900, time: "21:43", title: "Nowa flaga", color: "#fee75c", check: "KillAura (C)", vl: 8 },
  { at: 3500, time: "21:43", title: "Gracz wyrzucony", color: "#f0b232", check: "Reach (A)", vl: 10 },
  { at: 5100, time: "21:44", title: "Gracz zbanowany", color: "#ed4245", check: "KillAura (C)", vl: 15 },
];

export function DiscordDemo({ t }: DemoProps) {
  const shown = EVENTS.filter((e) => t >= e.at).slice(-3);

  return (
    <div className="flex h-full items-center justify-center">
      <div className="flex h-full w-full max-w-[560px] flex-col overflow-hidden rounded-xl bg-[#313338] shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_40px_80px_-30px_rgba(0,0,0,0.9)]">
        <div className="flex h-11 shrink-0 items-center gap-2 border-b border-black/30 px-4 text-[14px] font-semibold text-[#f2f3f5]">
          <span className="text-[20px] font-normal text-[#80848e]">#</span>
          fraudguard-alerty
        </div>
        <div className="flex flex-1 flex-col justify-end gap-4 overflow-hidden px-4 pb-4 [mask-image:linear-gradient(to_bottom,transparent,black_18%)]">
          <AnimatePresence initial={false}>
            {shown.map((e) => (
              <motion.div
                key={e.at}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="flex gap-3"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white">
                  <LogoMark className="size-[18px] text-[#111]" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[13.5px]">
                    <span className="font-semibold text-[#f2f3f5]">FraudGuard</span>
                    <span className="rounded bg-[#5865f2] px-1 text-[9.5px] font-semibold leading-[15px] text-white">APP</span>
                    <span className="ml-1 text-[11.5px] text-[#949ba4]">dziś o {e.time}</span>
                  </div>
                  <div className="mt-1.5 flex gap-3 rounded border-l-4 bg-[#2b2d31] px-3 py-2.5" style={{ borderColor: e.color }}>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13.5px] font-semibold text-[#f2f3f5]">{e.title}</div>
                      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[12px] sm:grid-cols-3">
                        {[
                          ["Gracz", "aftoxd"],
                          ["Check", e.check],
                          ["VL", String(e.vl)],
                          ["Serwer", "Survival"],
                          ["Ping", "38 ms"],
                        ].map(([k, v]) => (
                          <div key={k} className="min-w-0">
                            <div className="font-semibold text-[#f2f3f5]">{k}</div>
                            <div className="truncate text-[#b5bac1]">{v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <McHead name="aftoxd" className="size-10 shrink-0 rounded sm:size-12" />
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export function ServerDemo() {
  return (
    <FitBox>
      <div inert>
        <ServerCard s={useDemoServers()[0]} />
      </div>
    </FitBox>
  );
}
