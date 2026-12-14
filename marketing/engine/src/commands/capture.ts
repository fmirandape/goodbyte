import fs from "node:fs";
import path from "node:path";
import { chromium, type Page } from "playwright";
import type { Product, CaptureAction } from "../catalog.ts";
import { serveStatic } from "../server.ts";
import { runDir, ROOT } from "../paths.ts";
import { mockSupabase } from "../mock.ts";

/** Directorio a servir: variable GOODBYTE_<ID>_DIST si existe, si no el de la configuración (${localPath} se reemplaza). */
function resolveDir(p: Product, dir: string): string {
  const env = process.env[`GOODBYTE_${p.id.toUpperCase()}_DIST`];
  if (env) return env;
  return dir.replace("${localPath}", p.repository.localPath || "");
}

async function run(page: Page, base: string, a: CaptureAction, outDir: string, done: string[]) {
  switch (a.do) {
    case "goto": await page.goto(base + (a.path || "/"), { waitUntil: "networkidle" }); break;
    case "click": await (a.selector ? page.locator(a.selector) : page.getByText(a.text!, { exact: true })).first().click(); break;
    case "fill": {
      let value = a.value || "";
      if (a.valueEnv) {
        value = process.env[a.valueEnv] || "";
        if (!value) throw new Error(`Define la variable de entorno ${a.valueEnv}`);
      }
      const field = a.label ? page.getByLabel(a.label, { exact: true }) : page.getByPlaceholder(a.placeholder!);
      await field.first().fill(value);
      break;
    }
    case "wait": await page.waitForTimeout(a.ms ?? 1000); break;
    case "scroll": await page.mouse.wheel(0, a.y ?? 400); await page.waitForTimeout(400); break;
    case "scrollTo":
      // Desplaza la pantalla hasta que el texto quede arriba (recorta lo anterior sin alterar la interfaz).
      await page.getByText(a.text!, { exact: true }).first().evaluate((el, off) => {
        el.scrollIntoView({ block: "start" });
        let n: HTMLElement | null = el.parentElement;
        while (n && n.scrollHeight <= n.clientHeight) n = n.parentElement;
        if (n) n.scrollTop -= off;
      }, a.y ?? 0);
      await page.waitForTimeout(500);
      break;
    case "shot": {
      await page.waitForLoadState("networkidle").catch(() => {});
      await page.waitForTimeout(a.ms ?? 800);
      const file = path.join(outDir, `${a.name}.png`);
      await page.screenshot({ path: file });
      done.push(file);
      break;
    }
  }
}

export async function capture(p: Product): Promise<string[]> {
  const cfg = p.marketing.capture;
  if (!cfg) throw new Error(`${p.id}: falta marketing.capture en products/${p.id}.json`);
  const outDir = path.join(runDir(p.id), "captures");
  fs.mkdirSync(outDir, { recursive: true });

  let base: string;
  let close = () => {};
  if (cfg.serve.type === "static") {
    const s = await serveStatic(resolveDir(p, cfg.serve.dir), cfg.serve.port);
    base = s.url; close = s.close;
  } else {
    base = process.env[`GOODBYTE_${p.id.toUpperCase()}_URL`] || cfg.serve.baseUrl;
  }

  const browser = await chromium.launch();
  const done: string[] = [];
  try {
    for (const flow of cfg.flows) {
      const vp = flow.viewport || cfg.viewport;
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: vp.deviceScaleFactor, locale: "es-CO", timezoneId: "America/Bogota" });
      for (const r of cfg.routes || []) await ctx.route(r.url, (route) => route.fulfill({ path: path.join(ROOT, r.file) }));
      for (const b of cfg.block || []) await ctx.route(b, (route) => route.abort("blockedbyclient"));
      if (cfg.mock?.supabase) {
        await mockSupabase(ctx, cfg.mock.supabase);
        const host = new URL(cfg.mock.supabase.url).host;
        await ctx.routeWebSocket((u) => u.host === host, (ws) => ws.close());
      }
      if (cfg.clock) {
        const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
        await ctx.clock.setFixedTime(new Date(`${today}T${cfg.clock}:00-05:00`));
      }
      const page = await ctx.newPage();
      try {
        for (const a of flow.actions) await run(page, base, a, outDir, done);
        console.log(`  ✓ ${flow.name}`);
      } catch (e) {
        console.error(`  ✗ ${flow.name}: ${(e as Error).message.split("\n")[0]}`);
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
    close();
  }
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify({ product: p.id, base, at: new Date().toISOString(), files: done.map((f) => path.basename(f)) }, null, 2));
  return done;
}
