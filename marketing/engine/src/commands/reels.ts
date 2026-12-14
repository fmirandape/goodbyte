import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { chromium } from "playwright";
import type { Product } from "../catalog.ts";
import { runDir } from "../paths.ts";
import { buildHtml, openScene, seek, type SceneData } from "../render.ts";
import { capturePath, loadCampaign } from "./images.ts";

const W = 1080, H = 1920, FPS = 30, FADE = 0.5;

function ffmpegBin(): string {
  const bin = process.env.FFMPEG_PATH || "ffmpeg";
  try { execFileSync(bin, ["-version"], { stdio: "ignore" }); } catch { throw new Error("No se encontró FFmpeg. En macOS: brew install ffmpeg"); }
  return bin;
}

function encoder(bin: string): string[] {
  const list = execFileSync(bin, ["-hide_banner", "-encoders"], { encoding: "utf8" });
  if (list.includes("libx264")) return ["-c:v", "libx264", "-preset", "medium", "-crf", "18"];
  if (list.includes("h264_videotoolbox")) return ["-c:v", "h264_videotoolbox", "-b:v", "12M"];
  throw new Error("FFmpeg no tiene codificador H.264 (libx264 o h264_videotoolbox)");
}

function ffmpeg(bin: string, args: string[], input?: (stdin: NodeJS.WritableStream) => Promise<void>): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn(bin, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: [input ? "pipe" : "ignore", "inherit", "inherit"] });
    p.on("error", reject);
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg terminó con código ${code}`))));
    if (input) input(p.stdin!).then(() => p.stdin!.end(), reject);
  });
}

/** Reel vertical 1080x1920, 30 fps, MP4 H.264 sin audio, con 4 escenas animadas y fundidos; guarda también cada escena como PNG. */
export async function reels(p: Product) {
  const c = loadCampaign(p);
  await renderReel(p, c.reel.scenes, path.join(runDir(p.id), "reel"), `${p.id}-reel`, { badge: c.badge, footnote: c.footnote });
}

export async function renderReel(p: Product, scenes: SceneData[], out: string, name: string, extra: { badge?: string; footnote?: string }) {
  const brand = p.marketing.brand;
  if (!brand) throw new Error(`${p.id}: falta marketing.brand`);
  const c = extra;
  if (scenes.length !== 4) throw new Error("El reel debe tener exactamente 4 escenas");
  const bin = ffmpegBin();
  const enc = encoder(bin);
  const tmp = path.join(out, ".tmp");
  fs.mkdirSync(tmp, { recursive: true });

  const browser = await chromium.launch();
  const clips: { file: string; dur: number }[] = [];
  try {
    for (const [i, s] of scenes.entries()) {
      const dur = s.duration ?? 4.5;
      const n = Math.round(dur * FPS);
      const sceneName = `${name}-escena-${i + 1}-${s.layout}`;
      const html = buildHtml({ brand, scene: s, w: W, h: H, capturePath: capturePath(p, s.capture), badge: c.badge, footnote: c.footnote, device: p.marketing.capture?.device }, sceneName);
      const page = await openScene(browser, html, W, H);
      await seek(page, 60_000);
      await page.screenshot({ path: path.join(out, `${sceneName}.png`) });
      const clip = path.join(tmp, `${i + 1}.mp4`);
      await ffmpeg(bin, ["-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-vf", "scale=out_range=tv,format=yuv420p", ...enc, "-pix_fmt", "yuv420p", "-color_range", "tv", "-r", String(FPS), clip], async (stdin) => {
        for (let f = 0; f < n; f++) {
          await seek(page, (f / FPS) * 1000);
          const buf = await page.screenshot({ type: "jpeg", quality: 95 });
          if (!stdin.write(buf)) await new Promise((r) => stdin.once("drain", r));
        }
      });
      await page.close();
      clips.push({ file: clip, dur });
      console.log(`  ✓ escena ${i + 1} (${s.layout}, ${dur}s)`);
    }
  } finally {
    await browser.close();
  }

  // Fundidos entre escenas con xfade.
  const inputs = clips.flatMap((cl) => ["-i", cl.file]);
  let filter = "", prev = "[0:v]", offset = 0;
  for (let i = 1; i < clips.length; i++) {
    offset += clips[i - 1].dur - FADE;
    const label = i === clips.length - 1 ? "[v]" : `[x${i}]`;
    filter += `${prev}[${i}:v]xfade=transition=fade:duration=${FADE}:offset=${offset.toFixed(3)}${label};`;
    prev = label;
  }
  const total = clips.reduce((a, cl) => a + cl.dur, 0) - FADE * (clips.length - 1);
  const final = path.join(out, `${name}.mp4`);
  await ffmpeg(bin, [...inputs, "-filter_complex", filter.replace(/;$/, "") + ";[v]format=yuv420p[vout]", "-map", "[vout]", ...enc, "-pix_fmt", "yuv420p", "-color_range", "tv", "-r", String(FPS), "-movflags", "+faststart", final]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`  ✓ ${path.basename(final)} (${total.toFixed(1)} s)`);
}
