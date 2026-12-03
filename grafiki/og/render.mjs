import { open } from "./chrome.mjs";

const here = new URL(".", import.meta.url).pathname;
const c = await open();
await c.size(1200, 630, 2);
await c.go(`file://${here}og.html`, 2500);
await c.run("document.fonts.ready.then(() => 1)");
await c.shot(`${here}../../src/app/opengraph-image.png`);
await c.close();
