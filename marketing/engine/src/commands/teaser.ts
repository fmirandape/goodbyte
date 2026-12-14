import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import type { Product } from "../catalog.ts";
import { CAMPAIGNS_DIR, runDir } from "../paths.ts";
import { renderStill, type SceneData } from "../render.ts";
import { capturePath } from "./images.ts";
import { renderReel } from "./reels.ts";

interface Piece extends SceneData { id: string; caption: string }
const FORMATS = { feed: [1080, 1350], historia: [1080, 1920] } as const;

interface Teaser { product: string; audience?: string; notes?: string; footnote?: string; pieces: Piece[] }

/**
 * Campañas de expectativa de un producto: `<id>-expectativa.json` (una sola campaña) o
 * `<id>-expectativa-<público>.json` (una por público, p. ej. jugadores y dueños).
 */
function teaserFiles(p: Product, only?: string): { slug: string; file: string }[] {
  const re = new RegExp(`^${p.id}-(expectativa(?:-[a-z0-9-]+)?)\\.json$`);
  const found = fs.readdirSync(CAMPAIGNS_DIR).map((f) => re.exec(f)).filter((m): m is RegExpExecArray => !!m)
    .map((m) => ({ slug: m[1], file: path.join(CAMPAIGNS_DIR, m[0]) }))
    .filter((c) => !only || c.slug === `expectativa-${only}`).sort((a, b) => a.slug.localeCompare(b.slug));
  if (!found.length && only) console.log(`  (sin campaña expectativa-${only})`);
  else if (!found.length) throw new Error(`Falta marketing/campaigns/${p.id}-expectativa${only ? `-${only}` : "[-público]"}.json`);
  return found;
}

/** Cada campaña de expectativa: 4 piezas en feed y en historia, reel teaser con las mismas 4 escenas y textos por publicación. */
export async function teaser(p: Product, only?: string) {
  for (const c of teaserFiles(p, only)) {
    console.log(`  · ${c.slug}`);
    await teaserCampaign(p, c.slug, JSON.parse(fs.readFileSync(c.file, "utf8")));
  }
}

async function teaserCampaign(p: Product, slug: string, t: Teaser) {
  const brand = p.marketing.brand;
  if (!brand) throw new Error(`${p.id}: falta marketing.brand`);
  if (t.pieces.length !== 4) throw new Error(`${slug}: la campaña de expectativa debe tener 4 piezas`);
  const out = path.join(runDir(p.id), slug);

  const browser = await chromium.launch();
  try {
    for (const [fmt, [w, h]] of Object.entries(FORMATS)) {
      const dir = path.join(out, fmt);
      fs.mkdirSync(dir, { recursive: true });
      for (const [i, piece] of t.pieces.entries()) {
        const f = path.join(dir, `${p.id}-${slug}-${i + 1}-${piece.id}.png`);
        await renderStill({ brand, scene: piece, w, h, capturePath: capturePath(p, piece.capture), footnote: t.footnote, device: p.marketing.capture?.device }, f, browser);
      }
      console.log(`  ✓ ${fmt}: ${t.pieces.length} piezas`);
    }
  } finally {
    await browser.close();
  }

  await renderReel(p, t.pieces, path.join(out, "reel"), `${p.id}-${slug}-reel`, { footnote: t.footnote });

  const md = t.pieces.map((pc, i) => `## Publicación ${i + 1}: ${pc.id}\n\nArchivos: feed/${p.id}-${slug}-${i + 1}-${pc.id}.png · historia/${p.id}-${slug}-${i + 1}-${pc.id}.png\n\n${pc.caption}\n`).join("\n");
  fs.writeFileSync(path.join(out, "textos.md"), `# ${p.name} · campaña de expectativa${t.audience ? ` para ${t.audience}` : ""}\n\nOrden sugerido: una publicación cada 3 o 4 días. El reel teaser resume las 4.\n\n${md}`);
  console.log("  ✓ textos.md");
}
