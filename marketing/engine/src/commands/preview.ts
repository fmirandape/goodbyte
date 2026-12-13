import fs from "node:fs";
import path from "node:path";
import { OUTPUT_DIR } from "../paths.ts";

const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Galería HTML local (marketing/output/index.html) con todo lo generado. Se abre con doble clic; no publica nada. */
export function preview() {
  if (!fs.existsSync(OUTPUT_DIR)) throw new Error("Aún no hay material generado");
  const sections: string[] = [];
  for (const product of fs.readdirSync(OUTPUT_DIR).filter((d) => fs.statSync(path.join(OUTPUT_DIR, d)).isDirectory()).sort()) {
    const runs = fs.readdirSync(path.join(OUTPUT_DIR, product)).filter((d) => !d.startsWith(".")).sort().reverse();
    for (const run of runs) {
      const base = path.join(OUTPUT_DIR, product, run);
      const rel = (sub: string) => fs.existsSync(path.join(base, sub)) ? fs.readdirSync(path.join(base, sub)).filter((f) => !f.startsWith(".")).sort().map((f) => `${product}/${run}/${sub}/${f}`) : [];
      const imgs = rel("images").filter((f) => f.endsWith(".png"));
      const scenes = rel("reel").filter((f) => f.endsWith(".png"));
      const videos = rel("reel").filter((f) => f.endsWith(".mp4"));
      const caps = rel("captures").filter((f) => f.endsWith(".png"));
      const capFile = path.join(base, "images/caption.txt");
      const caption = fs.existsSync(capFile) ? fs.readFileSync(capFile, "utf8") : "";
      sections.push(`<section><h2>${esc(product)} <small>${esc(run)}</small></h2>
        ${imgs.length ? `<h3>Imágenes publicitarias (1080×1350)</h3><div class="grid">${imgs.map((f) => `<a href="${f}"><img src="${f}" loading="lazy"></a>`).join("")}</div>` : ""}
        ${videos.length ? `<h3>Reel (1080×1920)</h3><div class="grid">${videos.map((f) => `<video src="${f}" controls loop playsinline></video>`).join("")}${scenes.map((f) => `<a href="${f}"><img src="${f}" loading="lazy"></a>`).join("")}</div>` : ""}
        ${caption ? `<h3>Texto para la publicación</h3><pre>${esc(caption)}</pre>` : ""}
        ${caps.length ? `<details><summary>Capturas (${caps.length})</summary><div class="grid small">${caps.map((f) => `<a href="${f}"><img src="${f}" loading="lazy"></a>`).join("")}</div></details>` : ""}
      </section>`);
    }
  }
  const html = `<!doctype html><html lang="es"><meta charset="utf-8"><title>GoodByte · material de marketing</title>
<style>body{font-family:system-ui,sans-serif;margin:0;padding:32px;background:#0f172a;color:#e2e8f0}h1{margin:0 0 24px}section{margin-bottom:48px}
h2{border-bottom:1px solid #334155;padding-bottom:8px}small{color:#94a3b8;font-weight:400}h3{color:#94a3b8;font-size:14px;text-transform:uppercase;letter-spacing:1px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px}.grid.small{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}
img,video{width:100%;border-radius:12px;display:block;background:#1e293b}pre{white-space:pre-wrap;background:#1e293b;padding:16px;border-radius:12px;max-width:720px}</style>
<h1>GoodByte · material generado</h1><p>Revisión local. Nada se publica automáticamente.</p>${sections.join("")}</html>`;
  const file = path.join(OUTPUT_DIR, "index.html");
  fs.writeFileSync(file, html);
  console.log(`Vista previa: ${file}`);
}
