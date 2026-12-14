import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import type { Product } from "../catalog.ts";
import { CAMPAIGNS_DIR, runDir } from "../paths.ts";
import { renderStill, type SceneData } from "../render.ts";

export interface Campaign {
  product: string; badge?: string; footnote?: string; caption?: string;
  ads: (SceneData & { id: string })[];
  reel: { scenes: SceneData[] };
}

export function loadCampaign(p: Product): Campaign {
  const file = path.join(CAMPAIGNS_DIR, `${p.id}.json`);
  if (!fs.existsSync(file)) throw new Error(`Falta marketing/campaigns/${p.id}.json con los textos`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function capturePath(p: Product, name?: string): string | undefined {
  if (!name) return undefined;
  const f = path.join(runDir(p.id), "captures", `${name}.png`);
  if (!fs.existsSync(f)) throw new Error(`Falta la captura ${name}.png; ejecuta primero marketing:capture`);
  return f;
}

/** 4 imágenes publicitarias 1080x1350 (4:5, feed) + texto para la publicación. */
export async function images(p: Product) {
  const brand = p.marketing.brand;
  if (!brand) throw new Error(`${p.id}: falta marketing.brand`);
  const c = loadCampaign(p);
  const out = path.join(runDir(p.id), "images");
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const ad of c.ads) {
      const file = path.join(out, `${p.id}-${ad.id}.png`);
      await renderStill({ brand, scene: ad, w: 1080, h: 1350, capturePath: capturePath(p, ad.capture), badge: c.badge, footnote: c.footnote, device: p.marketing.capture?.device }, file, browser);
      console.log(`  ✓ ${path.basename(file)}`);
    }
  } finally {
    await browser.close();
  }
  if (c.caption) fs.writeFileSync(path.join(out, "caption.txt"), c.caption + "\n");
}
