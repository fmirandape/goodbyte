import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { chromium, type Browser, type Page } from "playwright";
import type { Brand } from "./catalog.ts";
import { ROOT, TEMPLATES_DIR } from "./paths.ts";

const require = createRequire(import.meta.url);

export interface SceneData {
  layout: "hero" | "feature" | "benefits" | "problem" | "cta" | "question" | "glimpse";
  /** glimpse: zona de la captura (fracciones 0-1), desenfoque en px y tamaño de la zona nítida (0-1). */
  crop?: { x: number; y: number; w: number; h: number }; blur?: number; focus?: number; focusX?: number; focusY?: number; showMark?: boolean;
  /** cta: texto pequeño bajo el botón. */
  note?: string;
  /** Marco del dispositivo para la captura: teléfono (por defecto) o laptop. */
  device?: "phone" | "laptop";
  eyebrow?: string; title: string; subtitle?: string; capture?: string; chips?: string[]; bullets?: string[]; duration?: number;
}

export interface RenderInput { brand: Brand; scene: SceneData; w: number; h: number; capturePath?: string; badge?: string; footnote?: string; device?: "phone" | "laptop" }

/** Ancho y alto de un PNG (cabecera IHDR). */
function pngSize(file: string): { w: number; h: number } {
  const b = fs.readFileSync(file).subarray(16, 24);
  return { w: b.readUInt32BE(0), h: b.readUInt32BE(4) };
}

function fontUrl(): string {
  const pkg = path.dirname(require.resolve("@fontsource-variable/inter/package.json"));
  return pathToFileURL(path.join(pkg, "files/inter-latin-wght-normal.woff2")).href;
}

/** Escribe el HTML de una escena (plantilla + datos) en la caché y devuelve su ruta. */
export function buildHtml(input: RenderInput, name: string): string {
  const cacheDir = path.join(ROOT, "marketing/.cache/render");
  fs.mkdirSync(cacheDir, { recursive: true });
  const cssOut = path.join(cacheDir, "ad.css");
  const css = fs.readFileSync(path.join(TEMPLATES_DIR, "ad.css"), "utf8").replace("{{FONT_URL}}", fontUrl());
  fs.writeFileSync(cssOut, css);
  const data = { ...input, capture: input.capturePath ? pathToFileURL(input.capturePath).href : "", captureSize: input.capturePath ? pngSize(input.capturePath) : undefined };
  delete (data as Record<string, unknown>).capturePath;
  const html = fs.readFileSync(path.join(TEMPLATES_DIR, "ad.html"), "utf8")
    .replace("{{CSS_URL}}", pathToFileURL(cssOut).href)
    .replace("{{DATA}}", JSON.stringify(data).replace(/</g, "\\u003c"));
  const file = path.join(cacheDir, `${name}.html`);
  fs.writeFileSync(file, html);
  return file;
}

export async function openScene(browser: Browser, file: string, w: number, h: number): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => i.decode().catch(() => {})));
    document.getAnimations().forEach((a) => a.pause());
  });
  return page;
}

export async function seek(page: Page, ms: number) {
  await page.evaluate((t) => document.getAnimations().forEach((a) => { a.currentTime = t; }), ms);
}

export async function renderStill(input: RenderInput, outFile: string, browser?: Browser) {
  const own = !browser;
  const b = browser || (await chromium.launch());
  try {
    const file = buildHtml(input, path.basename(outFile, ".png"));
    const page = await openScene(b, file, input.w, input.h);
    await seek(page, 60_000);
    await page.screenshot({ path: outFile });
    await page.close();
  } finally {
    if (own) await b.close();
  }
}
