# Propuesta: motor centralizado de marketing (Fase 3)

Estado: **aprobada e implementada** (2026-12-13). Uso en `marketing/engine/README.md`.

Primer objetivo práctico: por cada producto, 4 imágenes publicitarias + 1 reel con interfaces reales.

## 1. Principios
- Un solo motor; cada producto aporta solo su `products/<id>.json` (rutas a capturar, colores, tipografía, beneficios verificados).
- Todo local y gratuito. Sin publicación automática, sin servicios de pago, sin voz ni cámara.
- Textos comerciales solo desde `verifiedFeatures` y `commercialBenefits`; nunca cifras o testimonios inventados.
- Datos de demo ficticios: CanchaGo ya los trae embebidos (`data/courts.ts`); Vence360 usa `seed_demo` ("Empresa Demo SAS").

## 2. Evaluación de tecnologías
| Tecnología | Licencia | Uso propuesto | Decisión |
|---|---|---|---|
| Playwright | Apache-2.0 | Capturar pantallas reales y renderizar plantillas HTML a PNG | **Sí, núcleo** |
| HTML + CSS | — | Plantillas de anuncio, carrusel y escenas de reel con los tokens de cada producto | **Sí, núcleo** |
| SVG | — | Marcos de dispositivo (teléfono, laptop) dibujados por nosotros, íconos y formas | **Sí** |
| TypeScript | Apache-2.0 | Código del motor y CLI | **Sí** |
| FFmpeg | LGPL 2.1+ (GPL si se usa libx264) | Unir las 4 escenas en MP4 1080x1920, 30 fps, con zoom suave y transiciones | **Sí, para el primer reel**. Uso local, no se redistribuye. |
| Remotion | Licencia propia: gratis para individuos, empresas con hasta 3 empleados y evaluación; licencia de pago por encima | Animaciones de texto más ricas en React | **Opcional, fase posterior.** Válido gratis mientras GoodByte sea individual o ≤3 personas; revisar si crece. |
| React | MIT | Solo si se adopta Remotion | Diferido |
| Sharp | Apache-2.0 | Redimensionar u optimizar PNG | Diferido; Playwright ya entrega el tamaño final |

Fuentes de licencias: [Remotion LICENSE](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md), [FFmpeg legal](https://www.ffmpeg.org/legal.html).

## 3. Arquitectura
```
products/<id>.json ──► scan ──► capture (Playwright contra la app local con datos demo)
                                   │
                                   ▼
                       marketing/output/<id>/<fecha>/captures/*.png
                                   │
copy.<id>.json (textos ES, revisados) ─┤
templates/*.html (tokens del producto) ┴► images (Playwright → PNG 1080x1920 y 1080x1350)
                                   │
                                   ▼
                       4 escenas PNG ──► reels (FFmpeg → MP4 1080x1920, 30 fps, 15–20 s)
                                   │
                                   ▼
                       preview (galería HTML local)
```
- **marketing/engine/**: CLI en TypeScript (`src/commands/*.ts`), lee el catálogo.
- **marketing/templates/**: `ad-portrait.html`, `carousel.html`, `reel-scene-{problem,app,benefits,cta}.html`, `device-phone.svg`, `device-laptop.svg`. Reciben variables (colores, tipografía, textos, ruta de captura).
- **Textos**: `marketing/output/<id>/<fecha>/copy.json`, redactados a partir del JSON del producto y revisados por Farith antes de renderizar.
- **Reel (4 escenas, ~18 s)**: 1 Problema (4 s) · 2 Presentación con captura en el teléfono (5 s) · 3 Beneficios (5 s) · 4 Llamado a la acción (4 s); zoom lento por escena y fundidos de 0,5 s; H.264, `yuv420p`, sin audio. Las 4 escenas también quedan como PNG independientes.

## 4. Comandos (adaptación de los del brief)
| Comando | Qué hace |
|---|---|
| `npm run products:list` | Lista el catálogo |
| `npm run products:scan [-- --product=id]` | Valida cada JSON contra la plantilla y muestra último commit y cambios del repo (solo lectura) |
| `npm run marketing:capture -- --product=id` | Capturas reales de `captureRoutes` |
| `npm run marketing:images -- --product=id` | 4 imágenes publicitarias + carrusel |
| `npm run marketing:reels -- --product=id` | Reel MP4 + 4 PNG de escena |
| `npm run marketing:all -- --product=all` | Todo lo anterior |
| `npm run marketing:preview` | Galería HTML local de lo generado |

## 5. Dónde corre
- Las capturas necesitan la app levantada. Opción A (recomendada): el motor corre en el Mac de Farith, donde están ambos proyectos (Node instalado). Opción B: en la nube de Claude (Playwright, Node 22 y FFmpeg disponibles), pero CanchaGo requiere acceso al repo `fmirandape/GoBall` y Vence360 requiere Docker (cliente presente, demonio no disponible en la prueba).
- Plantillas, imágenes y reels pueden generarse en cualquiera de los dos lados una vez existan las capturas.

## 6. Plan de implementación (con punto de revisión en cada paso)
1. Repo o carpeta definitiva del workspace (D-05) y esqueleto del motor: `products:list`, `products:scan`.
2. Capturas de CanchaGo (app Expo web, sin backend; el login simulado se recorre con clics).
3. Plantillas HTML con tokens de CanchaGo y 4 imágenes → revisión de Farith.
4. Reel de CanchaGo con FFmpeg → revisión.
5. Capturas de Vence360 con `seed_demo` (contraseña desde variable de entorno, nunca escrita en archivos).
6. 4 imágenes y reel de Vence360 → revisión.
7. `marketing:preview` y `marketing:all`; actualizar CLAUDE.md.
