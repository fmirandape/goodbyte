import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "../../..");
export const PRODUCTS_DIR = path.join(ROOT, "products");
export const TEMPLATES_DIR = path.join(ROOT, "marketing/templates");
export const CAMPAIGNS_DIR = path.join(ROOT, "marketing/campaigns");
export const OUTPUT_DIR = path.join(ROOT, "marketing/output");

export function today(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Carpeta de salida de un producto para una fecha (por defecto hoy, o MARKETING_RUN). */
export function runDir(productId: string): string {
  const run = process.env.MARKETING_RUN || today();
  return path.join(OUTPUT_DIR, productId, run);
}
