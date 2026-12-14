import fs from "node:fs";
import path from "node:path";
import type { BrowserContext, Route } from "playwright";
import { ROOT } from "./paths.ts";

/**
 * Datos de demostración para capturar apps que hablan con Supabase sin tocar el proyecto real:
 * - Las lecturas (GET/HEAD a /rest/v1) se responden desde un archivo JSON local con filtros básicos de PostgREST.
 * - Toda escritura, Auth remoto, Storage y Edge Functions se bloquean: nada sale hacia producción.
 * - Fechas relativas en los datos: "{{hoy}}", "{{hoy+2}}", "{{hoy-1}}" (fecha local de Bogotá).
 */
export interface SupabaseMock {
  url: string;
  /** Ruta (desde la raíz del workspace) al JSON { tabla: filas[] } */
  fixtures: string;
  /** Sesión simulada (sin contraseña): el panel cree que hay un usuario conectado. */
  session?: { userId: string; email: string };
}

function day(offset: number): string {
  const d = new Date(Date.now() + offset * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(d);
}

function loadFixtures(file: string): Record<string, Record<string, unknown>[]> {
  const raw = fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\{\{hoy([+-]\d+)?\}\}/g, (_, n) => day(n ? Number(n) : 0));
  return JSON.parse(raw);
}

function parseVal(v: string): unknown {
  if (v === "true") return true;
  if (v === "false") return false;
  if (v === "null") return null;
  return v;
}

function applyQuery(rows: Record<string, unknown>[], q: URLSearchParams) {
  let out = rows.slice();
  for (const [key, val] of q) {
    if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(key)) continue;
    const dot = val.indexOf(".");
    const op = val.slice(0, dot), arg = val.slice(dot + 1);
    out = out.filter((r) => {
      const x = r[key];
      switch (op) {
        case "eq": return String(x) === String(parseVal(arg));
        case "neq": return String(x) !== String(parseVal(arg));
        case "gte": return String(x) >= arg;
        case "lte": return String(x) <= arg;
        case "gt": return String(x) > arg;
        case "lt": return String(x) < arg;
        case "in": return arg.replace(/^\(|\)$/g, "").split(",").map((s) => s.replace(/^"|"$/g, "")).includes(String(x));
        case "is": return x === parseVal(arg);
        case "ilike": return new RegExp("^" + arg.replace(/\*/g, ".*").replace(/%/g, ".*") + "$", "i").test(String(x ?? ""));
        case "cs": return Array.isArray(x) && arg.replace(/^\{|\}$/g, "").split(",").every((s) => (x as unknown[]).includes(s.replace(/^"|"$/g, "")));
        default: return true;
      }
    });
  }
  const order = q.get("order");
  if (order) {
    const keys = order.split(",").map((o) => { const [c, dir] = o.split("."); return { c, desc: dir === "desc" }; }).reverse();
    for (const { c, desc } of keys) out.sort((a, b) => (String(a[c]) < String(b[c]) ? -1 : String(a[c]) > String(b[c]) ? 1 : 0) * (desc ? -1 : 1));
  }
  const limit = q.get("limit");
  if (limit) out = out.slice(0, Number(limit));
  return out;
}

export async function mockSupabase(ctx: BrowserContext, m: SupabaseMock) {
  const data = loadFixtures(m.fixtures);
  const ref = new URL(m.url).hostname.split(".")[0];
  if (m.session) {
    const exp = Math.floor(Date.now() / 1000) + 3600 * 24;
    const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString("base64url");
    const user = { id: m.session.userId, email: m.session.email, aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {} };
    const token = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp, role: "authenticated", email: user.email })}.demo`;
    const value = JSON.stringify({ access_token: token, refresh_token: "demo", token_type: "bearer", expires_in: 86400, expires_at: exp, user });
    await ctx.addInitScript(([k, v]) => localStorage.setItem(k, v), [`sb-${ref}-auth-token`, value]);
  }
  await ctx.route(`${m.url}/**`, async (route: Route) => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.pathname.startsWith("/rest/v1/") && (req.method() === "GET" || req.method() === "HEAD")) {
      const table = decodeURIComponent(u.pathname.slice("/rest/v1/".length));
      const rows = applyQuery(data[table] || [], u.searchParams);
      const single = (req.headers()["accept"] || "").includes("vnd.pgrst.object");
      const headers = { "content-type": "application/json", "content-range": `0-${Math.max(rows.length - 1, 0)}/${rows.length}`, "access-control-allow-origin": "*", "access-control-expose-headers": "content-range" };
      if (single && rows.length !== 1) return route.fulfill({ status: 406, headers, body: JSON.stringify({ code: "PGRST116", message: "demo: sin fila" }) });
      return route.fulfill({ status: 200, headers, body: req.method() === "HEAD" ? "" : JSON.stringify(single ? rows[0] : rows) });
    }
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
    // Escrituras, Auth, Storage, Functions, Realtime: nunca llegan a producción.
    return route.abort("blockedbyclient");
  });
}
