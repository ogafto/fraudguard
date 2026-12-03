import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtempSync, rmSync } from "node:fs";

const BIN = join(homedir(), "Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell");
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function open() {
  const dir = mkdtempSync(join(tmpdir(), "fg-chrome-"));
  const proc = spawn(BIN, ["--headless", "--hide-scrollbars", "--allow-file-access-from-files", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "about:blank"]);
  const port = await new Promise((r) => proc.stderr.on("data", (d) => { const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(String(d)); if (m) r(m[1]); }));
  const [tab] = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); };
  const send = (method, params = {}) => new Promise((r) => { pending.set(++id, (m) => r(m.result ?? m)); ws.send(JSON.stringify({ id, method, params })); });
  return {
    size: (width, height, deviceScaleFactor = 1) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: width < 600 }),
    go: async (url, ms = 4000) => { await send("Page.navigate", { url }); await wait(ms); },
    run: async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.value,
    shot: async (file, clip) => writeFileSync(file, Buffer.from((await send("Page.captureScreenshot", { format: "png", ...(clip && { clip: { ...clip, scale: 1 }, captureBeyondViewport: true }) })).data, "base64")),
    close: async () => { ws.close(); proc.kill(); await wait(300); rmSync(dir, { recursive: true, force: true }); },
  };
}
