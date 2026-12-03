import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { open, wait } from "./chrome.mjs";

const here = new URL(".", import.meta.url).pathname;
const route = `${here}../../src/app/zrzut`;
mkdirSync(route);
const c = await open();
try {
  writeFileSync(`${route}/page.tsx`, `"use client";\nimport dynamic from "next/dynamic";\nexport default dynamic(() => import("../../../grafiki/og/zrzut"), { ssr: false });\n`);
  await wait(1500);
  await c.size(900, 900, 3);
  await c.go("http://localhost:3001/zrzut", 3000);
  const box = await c.run(`(async () => { for (let i = 0; i < 120 && !document.querySelector('#zrzut li')?.textContent.includes('lagswitch'); i++) await new Promise((r) => setTimeout(r, 250)); await document.fonts.ready; await new Promise((r) => setTimeout(r, 600)); const r = document.querySelector('#zrzut').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; })()`);
  if (!box) throw new Error("brak #zrzut na http://localhost:3001/zrzut");
  await c.shot(`${here}serwer.png`, box);
  console.log(box);
} finally {
  rmSync(route, { recursive: true });
  await c.close();
}
