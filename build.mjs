// Copy the public site into dist/portfolio/ for the Cloudflare Worker.
// GitHub Pages still serves the repo root, so this only affects sahidhdev.com.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const out = "dist/portfolio";
rmSync("dist", { recursive: true, force: true });
mkdirSync(`${out}/resume`, { recursive: true });

for (const p of ["index.html", "styles.css", "theme.js", "logo.svg", "og.png", "figures", "projects"]) {
  cpSync(p, `${out}/${p}`, { recursive: true });
}
// sahidhdev.com shows the contract packages and prices. The github.io mirror
// (repo root, <html class="mirror">) hides them with CSS.
const mirrorTag = '<html lang="en" class="mirror">';
const idx = `${out}/index.html`;
const html = readFileSync(idx, "utf8");
if (!html.includes(mirrorTag)) throw new Error(`${mirrorTag} not found in index.html`);
writeFileSync(idx, html.replace(mirrorTag, '<html lang="en">'));
// Only the PDF is public; resume sources and md2pdf.py stay in the repo.
cpSync("resume/Sahidhullah_H_Resume.pdf", `${out}/resume/Sahidhullah_H_Resume.pdf`);

writeFileSync("dist/_redirects", "/ /portfolio/ 302\n");
console.log("built dist/");
