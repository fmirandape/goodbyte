import fs from "node:fs";
import path from "node:path";
import { PRODUCTS_DIR } from "./paths.ts";
import type { SupabaseMock } from "./mock.ts";

export interface CaptureAction {
  /** goto: navega a una ruta · click: clic en texto visible · fill: escribe en un placeholder · wait: espera ms · shot: captura · scroll: rueda del ratón · scrollTo: deja el texto arriba (y = margen) */
  do: "goto" | "click" | "fill" | "wait" | "shot" | "scroll" | "scrollTo";
  path?: string;
  text?: string;
  /** click: selector CSS (alternativa a text) */
  selector?: string;
  placeholder?: string;
  /** fill: campo por su etiqueta visible (alternativa a placeholder) */
  label?: string;
  value?: string;
  /** fill: toma el valor de esta variable de entorno (para contraseñas de demo; nunca se escriben en archivos) */
  valueEnv?: string;
  ms?: number;
  name?: string;
  y?: number;
}

export interface CaptureConfig {
  /** static: sirve una carpeta ya compilada (solo lectura) · url: la app ya está corriendo */
  serve: { type: "static"; dir: string; port?: number } | { type: "url"; baseUrl: string };
  viewport: { width: number; height: number; deviceScaleFactor: number };
  device: "phone" | "laptop";
  /** Sirve un archivo local (ruta desde la raíz del workspace) en lugar de una URL externa, p. ej. librerías de un CDN. */
  routes?: { url: string; file: string }[];
  /** Bloquea por completo estas URLs (patrones glob de Playwright), p. ej. analítica o mapas. */
  block?: string[];
  /** Hora local fija (America/Bogota, "HH:MM") para que "hoy" y los turnos pasados salgan igual en cada corrida. */
  clock?: string;
  /** Datos de demostración en lugar del backend real (ver src/mock.ts). */
  mock?: { supabase?: SupabaseMock };
  flows: { name: string; actions: CaptureAction[]; viewport?: { width: number; height: number; deviceScaleFactor: number } }[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  status: { stage: string; summary: string };
  repository: { remote: string | null; localPath: string | null; branch?: string };
  urls: { local: string | null; commercial: string | null };
  technologies: string[];
  visualIdentity: { colors: Record<string, string | string[]>; fonts: string[]; tone: string; logo: { type: string; source: string } };
  audience: string[];
  verifiedFeatures: string[];
  commercialBenefits: string[];
  lastReviewed: string;
  marketing: { capture?: CaptureConfig; brand?: Brand; [k: string]: unknown };
}

/** Tokens visuales que usan las plantillas. */
export interface Brand {
  primary: string;
  primaryDark: string;
  accent: string;
  dark: string;
  darkAlt: string;
  light: string;
  text: string;
  muted: string;
  font: string;
  logoMark: string;
  logoText: [string, string];
  /** Color de la segunda parte del nombre (por defecto, primary). */
  logoAccent?: string;
  /** Color de la segunda parte del nombre sobre el fondo de marca (escena final). Por defecto, dark. */
  logoAccentOnBrand?: string;
}

interface CatalogEntry { id: string; config: string; doc: string; active: boolean }

const REQUIRED = ["id", "name", "repository", "description", "status", "technologies", "urls", "visualIdentity", "audience", "verifiedFeatures", "commercialBenefits", "lastReviewed"];

export function loadCatalog(): CatalogEntry[] {
  const raw = JSON.parse(fs.readFileSync(path.join(PRODUCTS_DIR, "catalog.json"), "utf8"));
  return raw.products as CatalogEntry[];
}

export function validate(p: Record<string, unknown>): string[] {
  return REQUIRED.filter((k) => p[k] === undefined || p[k] === null || p[k] === "").map((k) => `falta "${k}"`);
}

export function loadProduct(id: string): Product {
  const entry = loadCatalog().find((e) => e.id === id);
  if (!entry) throw new Error(`Producto "${id}" no está en products/catalog.json`);
  const p = JSON.parse(fs.readFileSync(path.join(PRODUCTS_DIR, entry.config), "utf8"));
  const errors = validate(p);
  if (errors.length) throw new Error(`${entry.config}: ${errors.join(", ")}`);
  return p as Product;
}

/** Resuelve --product=id|all a la lista de productos activos. */
export function selectProducts(arg: string | undefined): Product[] {
  const active = loadCatalog().filter((e) => e.active);
  if (!arg) throw new Error("Indica --product=<id> o --product=all");
  const ids = arg === "all" ? active.map((e) => e.id) : arg.split(",");
  return ids.map(loadProduct);
}
