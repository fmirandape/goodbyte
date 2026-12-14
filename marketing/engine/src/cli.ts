import { list, scan } from "./commands/products.ts";
import { selectProducts } from "./catalog.ts";
import { capture } from "./commands/capture.ts";
import { images } from "./commands/images.ts";
import { reels } from "./commands/reels.ts";
import { preview } from "./commands/preview.ts";
import { teaser } from "./commands/teaser.ts";

const [cmd, ...rest] = process.argv.slice(2);
const args = Object.fromEntries(
  rest.filter((a) => a.startsWith("--")).map((a) => {
    const [k, v] = a.slice(2).split("=");
    return [k, v ?? "true"];
  }),
);

async function main() {
  switch (cmd) {
    case "products:list": return list();
    case "products:scan": return scan(args.product);
    case "marketing:capture":
      for (const p of selectProducts(args.product)) { console.log(`Capturas · ${p.name}`); await capture(p); }
      return;
    case "marketing:images":
      for (const p of selectProducts(args.product)) { console.log(`Imágenes · ${p.name}`); await images(p); }
      return;
    case "marketing:reels":
      for (const p of selectProducts(args.product)) { console.log(`Reel · ${p.name}`); await reels(p); }
      return;
    case "marketing:all":
      for (const p of selectProducts(args.product)) {
        console.log(`\n== ${p.name}`);
        if (args["skip-capture"] !== "true") await capture(p);
        await images(p);
        await reels(p);
      }
      return preview();
    case "marketing:teaser":
      for (const p of selectProducts(args.product)) { console.log(`Expectativa · ${p.name}`); await teaser(p, args.campaign); }
      return preview();
    case "marketing:preview": return preview();
    default:
      console.log("Comandos: products:list | products:scan [--product=id] | marketing:capture|images|reels|teaser|all --product=id|all [--campaign=público] | marketing:preview");
      process.exitCode = 1;
  }
}

main().catch((e) => { console.error(`Error: ${e.message}`); process.exit(1); });
