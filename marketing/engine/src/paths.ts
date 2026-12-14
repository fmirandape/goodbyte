import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, "../../..");
export const PRODUCTS_DIR = path.join(ROOT, "products");
export const TEMPLATES_DIR = path.join(ROOT, "marketing/templates");
export const CAMPAIGNS_DIR = path.join(ROOT, "marketing/campaigns");
export const OUTPUT_DIR = path.join(ROOT, "marketing/output");

/** Fecha local (no UTC) fijada una sola vez al iniciar el comando, para que todos los pasos usen la misma carpeta. */
const RUN_DATE = (() => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
})();

export function today(): string {
  return RUN_DATE;
}

/** Carpeta de salida de un producto para una fecha (por defecto hoy, o MARKETING_RUN). */
export function runDir(productId: string): string {
  const run = process.env.MARKETING_RUN || today();
  return path.join(OUTPUT_DIR, productId, run);
}
