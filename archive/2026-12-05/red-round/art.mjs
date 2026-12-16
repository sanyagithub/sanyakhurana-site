// Draws the browser icon: a peacock eye on red. Run: node tools/art.mjs
// The feather itself is a licensed stock photo (assets/feather.webp, see CREDITS.md).
import fs from "node:fs";
fs.writeFileSync(new URL("../assets/favicon.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#d90d2b"/><ellipse cx="32" cy="32" rx="22" ry="25" fill="#e8c31f"/><ellipse cx="32" cy="32" rx="17" ry="20" fill="#a8551c"/><ellipse cx="32" cy="33" rx="12" ry="14" fill="#00c2cf"/><ellipse cx="32" cy="32" rx="7" ry="8" fill="#150f4f"/></svg>
`);
console.log("drew favicon.svg");
