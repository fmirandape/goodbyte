import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { loadCatalog, loadProduct, validate } from "../catalog.ts";
import { PRODUCTS_DIR } from "../paths.ts";

export function list() {
  const rows = loadCatalog().map((e) => {
    const p = loadProduct(e.id);
    return { id: p.id, nombre: p.name, estado: p.status.stage, activo: e.active ? "sí" : "no", revisado: p.lastReviewed };
  });
  console.table(rows);
}

function git(dir: string, args: string[]): string {
  try { return execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return ""; }
}

/** Solo lectura: valida la configuración y resume el estado del repositorio local si está disponible. */
export function scan(only?: string) {
  const entries = loadCatalog().filter((e) => !only || only === "all" || e.id === only);
  if (!entries.length) throw new Error(`Producto "${only}" no está en el catálogo`);
  for (const e of entries) {
    const raw = JSON.parse(fs.readFileSync(path.join(PRODUCTS_DIR, e.config), "utf8"));
    const errors = validate(raw);
    console.log(`\n${raw.name} (${e.id})`);
    console.log(`  configuración: ${errors.length ? "✗ " + errors.join(", ") : "✓ completa"}`);
    console.log(`  ficha: ${fs.existsSync(path.join(PRODUCTS_DIR, e.doc)) ? "✓" : "✗ falta " + e.doc}`);
    const dir = raw.repository?.localPath;
    if (dir && fs.existsSync(dir)) {
      console.log(`  repo local: ${dir}`);
      console.log(`  último commit: ${git(dir, ["log", "-1", "--format=%h %ad %s", "--date=short"]) || "(sin git)"}`);
      const dirty = git(dir, ["status", "--short"]).split("\n").filter(Boolean).length;
      console.log(`  cambios sin commit: ${dirty}`);
    } else {
      console.log(`  repo local: no disponible en esta máquina (${dir || "sin ruta"})`);
    }
    const cap = raw.marketing?.capture;
    console.log(`  capturas configuradas: ${cap ? cap.flows.length + " flujos" : "no"}`);
    console.log(`  revisado: ${raw.lastReviewed}`);
  }
}
