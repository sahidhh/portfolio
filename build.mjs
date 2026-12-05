// Copy the public site into dist/portfolio/ for the Cloudflare Worker.
// GitHub Pages still serves the repo root, so this only affects sahidhdev.com.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";

const out = "dist/portfolio";
rmSync("dist", { recursive: true, force: true });
mkdirSync(`${out}/resume`, { recursive: true });

for (const p of ["index.html", "styles.css", "theme.js", "figures", "projects"]) {
  cpSync(p, `${out}/${p}`, { recursive: true });
}
// Only the PDF is public; resume sources and md2pdf.py stay in the repo.
cpSync("resume/Sahidhullah_H_Resume.pdf", `${out}/resume/Sahidhullah_H_Resume.pdf`);

writeFileSync("dist/_redirects", "/ /portfolio/ 302\n");
console.log("built dist/");
