# Informe de descubrimiento y organización (Fases 1 y 2)

> **Corrección 2026-12-14:** lo dicho aquí sobre CanchaGo describe GoBall, un prototipo Expo descartado. El CanchaGo real es `github.com/fmirandape/canchago` (rama `claude/responsive-web-version-FRjyf`, canchago.com.co): MVP en producción con Supabase y Wompi en sandbox. La ficha vigente es `products/canchago.md`.

Fecha: 2026-12-13. Leyenda: [V] verificado · [S] supuesto · [P] propuesta. Detalle por producto en `products/*.md`.

## 1. Inventario de productos
| | CanchaGo | Vence360 |
|---|---|---|
| Qué es | Reserva de canchas (fútbol, basketball, pádel) para jugadores y dueños [V] | SaaS B2B de control de vencimientos para empresas [V] |
| Nombre en código | GoBall [V] | Vence360 [V] |
| Código | Mac `~/Proyectos/Claude/CanchaGo`, remote `fmirandape/GoBall` [V] | `fmirandape/Vence360` [V] |
| Mercado | No definido; datos de ejemplo de Buenos Aires en USD [V] / Argentina [S] | Colombia, COP [V] |
| Estado | Prototipo de interfaz [V] | MVP completo, no desplegado [V] |
| URL comercial | No verificada (hay config de Vercel) [V] | Ninguna [V] |

## 2. Diagnóstico técnico
- **CanchaGo:** Expo 55 + React Native 0.83 + expo-router + TypeScript; solo cliente, datos en memoria, sin backend, pruebas, CI ni README. El repo `fmirandape/Canchago` no tiene el código (gitlink vacío). [V]
- **Vence360:** Next.js 16 + FastAPI + PostgreSQL 16 (RLS) + Celery/Redis + Nginx en Docker Compose; 124 pruebas de backend y 20 E2E reportadas; CI en GitHub Actions; documentación completa. [V]

## 3. Estado funcional
- **CanchaGo:** 12 pantallas navegables (bienvenida, login, registro, explorar, detalle, reserva con pago simulado, mis reservas, perfiles, panel del dueño, canchas, calendario, finanzas). Login, pagos y altas son simulados. Faltan backend, auth, pagos, mapa, persistencia. [V]
- **Vence360:** etapas 0 a 7 de la Fase 1 hechas: multiempresa, roles, obligaciones, alertas, renovaciones, tablero, calendario, importación Excel, auditoría, landing con demo, datos ficticios. Pendiente lo de producción. [V]

## 4. Preparación comercial
- **CanchaGo: baja.** Sirve para mostrar el concepto; la publicidad debe decir "próximamente" o "demo". [P]
- **Vence360: media.** Listo para demos con datos ficticios, con landing y planes (Free a Empresarial, 0 a 149.900 COP/mes). Falta dominio, TLS, correo real, respaldos, revisión legal y cobro. [V]/[P]

## 5. Estructura creada
`/mnt/project-files/goodbyte/`: CLAUDE.md, README.md, products/{catalog.json, _template.json, canchago.json, canchago.md, vence360.json, vence360.md}, marketing/{engine, templates, output}, strategy/marketing-engine.md, documentation/{discovery-report.md, decisions.md}.

## 6. Arquitectura propuesta del motor
Playwright (capturas y render de plantillas HTML/CSS a PNG) + SVG propios para mockups + FFmpeg para reels MP4 1080x1920 a 30 fps; Remotion opcional más adelante. Detalle en `strategy/marketing-engine.md`.

## 7. Plan de implementación
Ver `strategy/marketing-engine.md` §6: 7 pasos, empezando por CanchaGo (más simple de levantar) y con revisión tras cada entrega.

## 8. Dependencias y bloqueos
1. Nombre de CanchaGo para la publicidad: ¿CanchaGo o GoBall?
2. Dónde corre el motor (Mac de Farith o nube); para la nube hace falta acceso a `fmirandape/GoBall`.
3. Ningún producto tiene logo en archivo; CanchaGo usa el emoji ⚽ y el ícono de plantilla de Expo.
4. Vence360 necesita Docker en marcha y `DEMO_PASSWORD` para capturar con datos demo.
5. Fotos de canchas de CanchaGo vienen de Unsplash; confirmar uso en anuncios.
6. Versionado del workspace: proponer repo privado `fmirandape/goodbyte` (no creado).
