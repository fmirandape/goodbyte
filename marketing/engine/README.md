# Motor de marketing de GoodByte

Genera, para cualquier producto del catálogo, capturas reales, 4 imágenes publicitarias (1080×1350), un reel vertical (1080×1920, 30 fps, MP4) con sus 4 escenas en PNG, el texto de la publicación y una galería local. Todo corre en local; nada se publica.

## Requisitos (una vez)
- Node.js 20 o superior y FFmpeg (`brew install ffmpeg` en macOS).
- En la raíz del workspace: `npm install` y `npm run setup` (descarga Chromium para Playwright).

## Uso
```bash
npm run products:list
npm run products:scan                       # o -- --product=canchago
npm run marketing:capture -- --product=canchago
npm run marketing:images  -- --product=canchago
npm run marketing:reels   -- --product=canchago
npm run marketing:all     -- --product=canchago   # o --product=all
npm run marketing:teaser  -- --product=canchago   # campañas de expectativa (todas las del producto)
npm run marketing:teaser  -- --product=canchago --campaign=duenos   # solo una
npm run marketing:preview                   # abre marketing/output/index.html
```
Salida: `marketing/output/<producto>/<AAAA-MM-DD>/{captures,images,reel}`. `MARKETING_RUN=<nombre>` cambia la carpeta de la corrida.

## Cómo funciona
| Pieza | Archivo |
|---|---|
| Catálogo y validación | `src/catalog.ts` (lee `products/catalog.json` y `products/<id>.json`) |
| Capturas | `src/commands/capture.ts`: sigue los flujos de `marketing.capture` del JSON del producto con Playwright. `serve.type: "static"` sirve una carpeta compilada en solo lectura; `"url"` usa una app ya levantada. |
| Plantillas | `marketing/templates/ad.html` + `ad.css`: diseños `hero`, `feature`, `benefits`, `problem`, `cta`, con los colores de `marketing.brand`. |
| Textos | `marketing/campaigns/<id>.json`: anuncios, 4 escenas del reel y texto de la publicación. Solo funciones verificadas. |
| Imágenes | `src/commands/images.ts` |
| Reel | `src/commands/reels.ts`: anima cada escena cuadro a cuadro (Playwright), codifica con FFmpeg y une con fundidos. |
| Galería | `src/commands/preview.ts` |

## Variables de entorno opcionales
- `GOODBYTE_<ID>_DIST`: carpeta compilada a servir en lugar de la del JSON.
- `GOODBYTE_<ID>_URL`: URL de una app ya levantada.
- `FFMPEG_PATH`: ruta a FFmpeg.

## Agregar un producto
1. `products/<id>.json` con `marketing.brand` y `marketing.capture`.
2. `marketing/campaigns/<id>.json` con los textos (copiar el de CanchaGo).
3. `npm run marketing:all -- --product=<id>`.

## Licencias
Playwright (Apache-2.0), tsx (MIT), TypeScript (Apache-2.0), Inter (OFL-1.1), FFmpeg (LGPL/GPL, se usa como programa local, sin redistribuir).
