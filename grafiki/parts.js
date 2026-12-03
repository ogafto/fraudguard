const LOGO = "M84.66,50.83L178.06,50.83L198.17,16L24.33,16ZM135.2,154.34L80.05,58.81L19.72,23.98L135.2,224ZM142.47,92.6L134.07,107.14L142.47,121.69L163.27,121.69L144.42,154.34L144.42,224L220.28,92.6Z";
function logo(size, chrome = true, id = "g" + Math.random().toString(36).slice(2)) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 240 240"><defs><linearGradient id="${id}" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#c9c9cf"/><stop offset=".55" stop-color="#f4f4f6"/><stop offset="1" stop-color="#7c7c85"/></linearGradient></defs><path fill="${chrome ? `url(#${id})` : "#f7f8f8"}" fill-rule="evenodd" d="${LOGO}"/></svg>`;
}
const DISCORD = `<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.5 0L8.6 3a19.7 19.7 0 0 0-4.9 1.5C.6 9.1-.3 13.6.1 18.1a19.9 19.9 0 0 0 6 3l1.3-2.1a13 13 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8 15.4c-1.2 0-2.2-1.1-2.2-2.4S6.8 10.6 8 10.6s2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/></svg>`;
function discordLine() {
  return `<div class="discord">${DISCORD}<span>discord.gg/<b>fraudguard</b></span></div>`;
}
const MC = "../public/mc/";
function head(size, radius = 8) {
  return `<svg width="${size}" height="${size}" viewBox="8 8 8 8" style="border-radius:${radius}px;image-rendering:pixelated"><image href="${MC}skin/aftoxd.png" width="64" height="64" preserveAspectRatio="xMinYMin meet"/><image href="${MC}skin/aftoxd.png" width="64" height="64" x="-32" preserveAspectRatio="xMinYMin meet"/></svg>`;
}
const COLORS = { "0": "#000", "4": "#AA0000", "6": "#FFAA00", "7": "#AAAAAA", "8": "#555555", a: "#55FF55", b: "#55FFFF", c: "#FF5555", d: "#FF55FF", e: "#FFFF55", f: "#FFFFFF" };
function shade(hex) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgb(${(n >> 16) >> 2},${((n >> 8) & 255) >> 2},${(n & 255) >> 2})`;
}
function mc(text) {
  return text
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .split("§")
    .map((chunk, i) => {
      if (i === 0) return chunk ? `<span style="color:#fff;text-shadow:.125em .125em 0 ${shade("#fff")}">${chunk}</span>` : "";
      const c = COLORS[chunk[0]] || "#fff";
      const t = chunk.slice(1);
      return t ? `<span style="color:${c};text-shadow:.125em .125em 0 ${shade(c)}">${t}</span>` : "";
    })
    .join("");
}
