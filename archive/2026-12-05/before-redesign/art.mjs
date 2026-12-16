// Draws the peacock feather and blossom artwork. Run: node tools/art.mjs
import fs from "node:fs";
const out = new URL("../assets/", import.meta.url);
const n = (v) => Math.round(v * 10) / 10;

// stem: a gentle S from the quill (bottom) to the eye
const P = [[150, 690], [235, 520], [165, 380], [210, 215]];
const at = (t) => [0, 1].map((i) => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t ** 2 * P[2][i] + t ** 3 * P[3][i]);

const barbs = [];
const barb = (x, y, ex, ey, bend, colour, width, opacity) =>
  barbs.push(`<path d="M${n(x)} ${n(y)}Q${n((x + ex) / 2 + bend)} ${n((y + ey) / 2 + 14)} ${n(ex)} ${n(ey)}" stroke="${colour}" stroke-width="${width}" opacity="${opacity}"/>`);

const greens = ["#0f7c6c", "#2f9a6a", "#0a6a78", "#7aa83f"];
for (let i = 0; i < 46; i++) {
  const t = 0.12 + (i / 46) * 0.8;
  const [x, y] = at(t);
  const reach = 45 + 120 * Math.sin(t * Math.PI * 0.72);
  for (const side of [-1, 1]) {
    const j = Math.sin(i * 7.3 + side) * 9;
    barb(x, y, x + side * (reach + j), y - 62 - 45 * t + j, side * 18, greens[(i + (side > 0 ? 2 : 0)) % 4], 1.4, 0.72);
  }
}
// crown of barbs around the eye
for (let i = 0; i <= 90; i++) {
  const a = Math.PI * (0.88 + (i / 90) * 1.24);
  const r = 168 + Math.sin(i * 5.1) * 14;
  barb(210, 205, 210 + Math.cos(a) * r * 0.9, 205 + Math.sin(a) * r, Math.cos(a) * 10, greens[i % 4], 1.2, 0.6);
}

const eye = `<g transform="translate(210 170)">
<path d="M0 -98C58 -98 86 -46 82 6C78 62 36 96 0 112C-36 96 -78 62 -82 6C-86 -46 -58 -98 0 -98Z" fill="#7aa83f" opacity=".55"/>
<path d="M0 -80C46 -80 68 -38 65 4C62 48 30 76 0 90C-30 76 -62 48 -65 4C-68 -38 -46 -80 0 -80Z" fill="#e0a526"/>
<path d="M0 -62C35 -62 52 -30 50 3C48 36 24 58 0 70C-24 58 -48 36 -50 3C-52 -30 -35 -62 0 -62Z" fill="#9a6a24"/>
<path d="M0 -46C28 -46 40 -22 38 4C36 30 18 44 0 52C-18 44 -36 30 -38 4C-40 -22 -28 -46 0 -46Z" fill="#14a3a8"/>
<path d="M0 -22C13 -38 31 -24 28 -3C25 20 12 32 0 36C-12 32 -25 20 -28 -3C-31 -24 -13 -38 0 -22Z" fill="#17306e"/>
</g>`;

fs.writeFileSync(new URL("feather.svg", out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 700">
<g fill="none" stroke-linecap="round">${barbs.join("")}<path d="M${P[0]}C${P[1]} ${P[2]} ${P[3]}" stroke="#8a7a3a" stroke-width="4"/></g>
${eye}
</svg>
`);

const flower = (x, y, r, colour, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})">${[0, 72, 144, 216, 288].map((a) =>
  `<path transform="rotate(${a})" d="M0 0C${-r * 0.7} ${-r * 0.45} ${-r * 0.5} ${-r * 1.15} 0 ${-r}C${r * 0.5} ${-r * 1.15} ${r * 0.7} ${-r * 0.45} 0 0Z" fill="${colour}"/>`).join("")}<circle r="${n(r * 0.18)}" fill="#e0a526"/></g>`;
const leaf = (x, y, turn) => `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0Q16 -12 34 0Q16 12 0 0Z" fill="#2f9a6a" opacity=".75"/>`;

fs.writeFileSync(new URL("blooms.svg", out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 60">
<path d="M10 38C80 14 130 54 200 32S290 24 310 30" fill="none" stroke="#2f9a6a" stroke-width="1.5"/>
${leaf(46, 28, -30)}${leaf(112, 38, 35)}${leaf(212, 30, -25)}${leaf(262, 28, 30)}
${flower(86, 30, 13, "#d9608a", 12)}${flower(160, 38, 20, "#c7467a", -8)}${flower(236, 27, 11, "#e88fae", 25)}
</svg>
`);

fs.writeFileSync(new URL("favicon.svg", out), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0a4f5c"/><ellipse cx="32" cy="33" rx="21" ry="24" fill="#e0a526"/><ellipse cx="32" cy="34" rx="14" ry="17" fill="#14a3a8"/><ellipse cx="32" cy="35" rx="8" ry="10" fill="#17306e"/></svg>
`);
console.log("drew feather.svg, blooms.svg, favicon.svg");
