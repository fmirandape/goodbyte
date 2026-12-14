# GoodByte Digital — contexto permanente del workspace

Lee este archivo al empezar cualquier sesión. Mantenlo actualizado cuando cambie una decisión, una ruta o el estado de un producto.

## Qué es
Workspace central (interno, sin marca corporativa) para conocer, documentar, gestionar y promocionar las apps SaaS de GoodByte. No es un portal ni un CRM.

## Ubicación
- Workspace: `/mnt/project-files/goodbyte/` (carpeta compartida del proyecto en Claude) y copia de trabajo en la Mac de Farith: `~/Proyectos/SaaS/goodbyte`. Repositorio privado: `github.com/fmirandape/goodbyte` (rama `main`). `marketing/output/` no se versiona salvo `.gitkeep`.
- Catálogo: `products/catalog.json` → un archivo `products/<id>.json` por producto + ficha `products/<id>.md`.

## Productos (ver catálogo para el detalle)
| id | Nombre | Código | Estado |
|---|---|---|---|
| canchago | CanchaGo (en código: GoBall) | Mac: `/Users/farithmiranda/Proyectos/Claude/CanchaGo` · remote `github.com/fmirandape/GoBall` | Prototipo de interfaz, datos simulados |
| vence360 | Vence360 | `github.com/fmirandape/Vence360` · Mac: `/Users/farithmiranda/Vence360` | MVP completo en código, no desplegado |

Ojo: `github.com/fmirandape/Canchago` NO contiene el código (solo un gitlink vacío).

## Ejecución local
- CanchaGo: `npx expo start --web --port 8081` → http://localhost:8081
- Vence360: `cp .env.example .env && docker compose up -d --build` → http://localhost ; datos ficticios: `docker compose exec backend python -m app.cli.seed_demo`

## Reglas obligatorias
- Productos independientes: no compartir bases de datos ni código de producto.
- No modificar repos de producto sin autorización explícita (ni commits, ramas ni PRs).
- No tocar producción, no desplegar, no publicar en redes, no contratar servicios de pago.
- Sin secretos ni datos reales de clientes en este workspace. Solo datos ficticios de demo.
- No inventar funcionalidades: todo dato comercial debe salir de `verifiedFeatures` / `commercialBenefits` del JSON del producto.
- Marcar siempre [V] verificado (con archivo) / [S] supuesto / [P] propuesta.
- Verificar licencias antes de añadir herramientas. Preferir local, automatizado, bajo costo. Evitar sobreingeniería.

## Motor de marketing (Fase 3, aprobado por Farith el 2026-12-13)
- Código: `marketing/engine/` (TypeScript con tsx, Playwright, FFmpeg). Uso y detalle en `marketing/engine/README.md`.
- Textos por producto: `marketing/campaigns/<id>.json`. Plantillas: `marketing/templates/ad.html` y `ad.css`.
- Comandos: `npm run products:list|products:scan|marketing:capture|marketing:images|marketing:reels|marketing:all|marketing:preview`.
- Decisiones de Farith: en la publicidad se usa el nombre **CanchaGo** (no GoBall). La generación oficial corre en su **Mac** (copia del workspace en `~/Proyectos/SaaS/goodbyte`).
- CanchaGo: se sirve `dist/` ya compilado en solo lectura (su bundle coincide con el código actual). Se evitan las pantallas de bienvenida y perfil porque muestran "GoBall". La imagen 01 y la escena 2 del reel usan `explorar-lista` (filtro Fútbol, desde "Canchas cercanas") para no mostrar la tarjeta destacada cortada de SportZone (decisión de Farith, 2026-12-14).
- Hallazgos de la app CanchaGo en web: la gráfica semanal del panel del dueño no muestra barras y el precio inferior del detalle de cancha se ve en vertical. No se usan esas zonas en anuncios.

## Historial de corridas
- 2026-12-13 (hora de Colombia): primera corrida en la Mac de CanchaGo, correcta: 7 capturas con fotos reales, 4 imágenes y reel de 17,5 s. Arreglos posteriores: la fecha de la corrida usa la hora local y se fija una vez (antes se usaba UTC y fallaba si se cruzaba la medianoche); el reel se codifica en yuv420p de rango limitado (antes salía como yuvj420p, que algunas redes rechazan).

## Vence360 en el motor
- Capturas contra el stack de Docker con "Empresa Demo SAS" (`seed_demo`). URL por defecto http://localhost; se cambia con `GOODBYTE_VENCE360_URL`. La contraseña demo va en `VENCE360_DEMO_PASSWORD` (nunca en archivos).
- Para no tocar el repo de Vence360, el stack se levanta desde un clon en `marketing/.cache/vence360` (ignorado por git) con su propio `.env` y puerto 8360.
- Escritorio 1280x800 @2x (marco de laptop) para anuncios y reel. La captura móvil (`panel-movil`) existe pero no se usa: la escena 2 pasó a escritorio porque en móvil la cifra se desborda (decisión de Farith, 2026-12-14).
- Hallazgo: en móvil, la tarjeta "Valor estimado que vence en 90 días" del tablero se desborda con cifras grandes.

## Campañas de expectativa
- Plan: `strategy/campanas-expectativa.md`. Textos: `marketing/campaigns/<id>-expectativa.json` (4 piezas: pregunta, pista 1, pista 2, revelación).
- `npm run marketing:teaser -- --product=<id>` → `marketing/output/<id>/<fecha>/expectativa/{feed,historia,reel}` + `textos.md`. Reutiliza las capturas de la corrida (usa `MARKETING_RUN=<fecha>` para apuntar a una corrida existente).
- Sin fecha de lanzamiento; llamado: "Solicita tu prueba" + "Escríbenos por mensaje directo". Cuando existan las cuentas de Instagram y TikTok, agregar el @ en el campo `note` de la pieza 4.
- Varias campañas por producto: `<id>-expectativa-<público>.json` → salida en `expectativa-<público>/`; `--campaign=<público>` genera solo una.
- CanchaGo tiene dos (Farith, 2026-12-14): `duenos` (dueños y emprendedores; se lanza ya, busca el primer cliente) y `jugadores` (reservan desde el navegador sin descargar nada; se lanza con el primer dueño cliente). El enlace propio de reservas de cada cancha **no existe aún en el código**, pero Farith decidió ofrecerlo (hay que construirlo antes del primer cliente).
- Sin "Próximamente" ni "muy pronto" en ninguna pieza (Farith, 2026-12-14: suena a que no estamos listos). Solo se anuncia lo que ya existe; llamado "Prueba gratis 2 meses" + "Escríbenos por mensaje directo" (la prueba es gratis por 2 meses, Farith 2026-12-14). La expectativa se apoya en lo que el producto hace o hará al entregarlo.

## Estado del trabajo
- 2026-12-13: Fases 1 y 2 hechas. Motor implementado; primera entrega de CanchaGo (4 imágenes + reel) en revisión. Vence360 pendiente (requiere Docker + `seed_demo` y `DEMO_PASSWORD`).

## Cómo agregar un producto
1. Copiar `products/_template.json` a `products/<id>.json` y completarlo con datos verificados.
2. Crear `products/<id>.md` con la misma estructura de las fichas existentes.
3. Añadir `{ "id", "config", "doc", "active" }` en `products/catalog.json`.

## Documentos
- `documentation/discovery-report.md`: informe de Fases 1 y 2.
- `documentation/decisions.md`: decisiones técnicas (D-xx).
- `strategy/marketing-engine.md`: arquitectura y plan del motor de marketing.
