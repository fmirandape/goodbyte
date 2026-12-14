import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import type { Product } from "../catalog.ts";
import { CAMPAIGNS_DIR, runDir } from "../paths.ts";
import { renderStill, type SceneData } from "../render.ts";
import { capturePath } from "./images.ts";
import { renderReel } from "./reels.ts";

interface Piece extends SceneData { id: string; caption: string }
interface Teaser { product: string; notes?: string; footnote?: string; pieces: Piece[] }

const FORMATS = { feed: [1080, 1350], historia: [1080, 1920] } as const;

/** Campaña de expectativa: 4 piezas en feed y en historia, reel teaser con las mismas 4 escenas y textos por publicación. */
export async function teaser(p: Product) {
  const brand = p.marketing.brand;
  if (!brand) throw new Error(`${p.id}: falta marketing.brand`);
  const file = path.join(CAMPAIGNS_DIR, `${p.id}-expectativa.json`);
  if (!fs.existsSync(file)) throw new Error(`Falta marketing/campaigns/${p.id}-expectativa.json`);
  const t: Teaser = JSON.parse(fs.readFileSync(file, "utf8"));
  if (t.pieces.length !== 4) throw new Error("La campaña de expectativa debe tener 4 piezas");
  const out = path.join(runDir(p.id), "expectativa");

  const browser = await chromium.launch();
  try {
    for (const [fmt, [w, h]] of Object.entries(FORMATS)) {
      const dir = path.join(out, fmt);
      fs.mkdirSync(dir, { recursive: true });
      for (const [i, piece] of t.pieces.entries()) {
        const f = path.join(dir, `${p.id}-expectativa-${i + 1}-${piece.id}.png`);
        await renderStill({ brand, scene: piece, w, h, capturePath: capturePath(p, piece.capture), footnote: t.footnote, device: p.marketing.capture?.device }, f, browser);
      }
      console.log(`  ✓ ${fmt}: ${t.pieces.length} piezas`);
    }
  } finally {
    await browser.close();
  }

  await renderReel(p, t.pieces, path.join(out, "reel"), `${p.id}-expectativa-reel`, { footnote: t.footnote });

  const md = t.pieces.map((pc, i) => `## Publicación ${i + 1}: ${pc.id}\n\nArchivos: feed/${p.id}-expectativa-${i + 1}-${pc.id}.png · historia/${p.id}-expectativa-${i + 1}-${pc.id}.png\n\n${pc.caption}\n`).join("\n");
  fs.writeFileSync(path.join(out, "textos.md"), `# ${p.name} · campaña de expectativa\n\nOrden sugerido: una publicación cada 3 o 4 días. El reel teaser resume las 4.\n\n${md}`);
  console.log("  ✓ textos.md");
}
