# Vence360 — ficha de producto

Última revisión: 2026-12-13 · Configuración: [vence360.json](vence360.json)

Leyenda: **[V]** verificado (con archivo) · **[S]** supuesto · **[P]** propuesta.

## 1. Identificación
- **Nombre:** Vence360. Lema: "Controla tus vencimientos. Protege tu negocio." [V] `README.md`, `frontend/src/app/page.tsx`
- **Repositorio:** `github.com/fmirandape/Vence360`, rama `main` (`f9662af`, 14 commits, PR #1 a #6 fusionados el 2026-12-13). [V] `git log`
- **Copia local:** `/Users/farithmiranda/Vence360` en el Mac (detectada por nombre, no inspeccionada).

## 2. Descripción, objetivo y público [V] `README.md`, `docs/PLAN_FASE1.md`
- SaaS B2B multiempresa para registrar, controlar y notificar vencimientos: contratos, licencias, pólizas, certificaciones, permisos, mantenimientos, obligaciones tributarias, dominios y certificados SSL.
- **Mercado inicial:** Colombia (COP, `America/Bogota`).
- **Público:** mipymes, firmas contables, consultorios, transporte, propiedad horizontal, tecnología, abogados, servicios y profesionales independientes.
- **Estrategia documentada:** lanzar un MVP para validar si los clientes pagan antes de construir monetización avanzada (Fase 2) o integraciones e IA (Fase 3).
- **Propuesta de valor (landing):** "Contratos, pólizas, licencias, permisos, impuestos y mantenimientos en un solo lugar, con alertas antes de que algo se venza. Deja atrás el Excel y los recordatorios por WhatsApp." "Sin tarjeta de crédito."

## 3. Stack y arquitectura [V] `README.md`, `frontend/package.json`, `docker-compose.yml`
- Monolito modular: Next.js 16.5 + React 19.3 + TypeScript + Tailwind 4 + Recharts (frontend); FastAPI + SQLAlchemy 2 + Alembic + Celery/Redis (backend); PostgreSQL 16 con RLS; Nginx; Docker Compose; Mailpit en desarrollo.
- Pruebas: pytest (124 pasadas según `docs/PROGRESS.md`), Playwright E2E (20 pasadas), CI en GitHub Actions (`.github/workflows/ci.yml`). Los resultados son los reportados en el repo; no se re-ejecutaron aquí.
- Detalle en `docs/ARCHITECTURE.md`, `docs/DATA_MODEL.md`, `docs/ARCHITECTURE_DECISIONS.md`.

## 4. Rutas y pantallas [V] `frontend/src/app/`
| Ruta | Pantalla |
|---|---|
| `/` | Landing: hero, beneficios, sectores, planes, preguntas frecuentes, solicitud de demostración |
| `/registro`, `/ingresar`, `/recuperar`, `/restablecer`, `/verificar-correo`, `/invitacion` | Autenticación |
| `/terminos`, `/privacidad` | Legales (borradores) |
| `/app` | Tablero con indicadores |
| `/app/obligaciones`, `/nueva`, `/[id]`, `/importar` | Obligaciones: listado, alta, detalle, importación |
| `/app/calendario` | Calendario mensual y lista |
| `/app/renovaciones` | Por renovar e historial |
| `/app/notificaciones` | Bandeja y preferencias |
| `/app/usuarios`, `/app/configuracion` | Usuarios y catálogos/umbrales |
| `/app/auditoria` | Auditoría |
| `/app/admin/solicitudes` | Solicitudes de demo (superadministrador) |

## 5. Funcionalidades
**Implementadas [V] `docs/PROGRESS.md` (etapas 0 a 7) y código:** registro de organización, login, verificación, recuperación e invitaciones; multiempresa con RLS; 5 roles; obligaciones completas con historial, comentarios, operaciones masivas y CSV; semáforo configurable; motor de vencimientos con alertas por correo y en la app, reintentos y escalamiento; renovaciones; tablero; calendario; importación Excel/CSV con vista previa; auditoría; landing con formulario de demo; datos ficticios "Empresa Demo SAS".

**Pendientes [V] `docs/PRODUCTION_CHECKLIST.md`, `docs/PROGRESS.md`:** TLS y dominio, SMTP real (SPF/DKIM/DMARC), respaldos programados, revisión legal (Ley 1581 de 2012), pentest, monitoreo, pagos (Wompi mencionado como ejemplo, Fase 2), WhatsApp/SMS, 2FA, iCal y reportes, pantalla de superadministrador.

## 6. Modelo de negocio [V] `backend/migrations/versions/20261213_0001_auth_y_multi_tenant.py`
| Plan | Mensual (COP) | Anual (COP) | Obligaciones | Usuarios |
|---|---|---|---|---|
| Free | 0 | 0 | 5 | 1 |
| Básico | 29.900 | 299.000 | 30 | 3 |
| Profesional | 69.900 | 699.000 | 200 | 10 |
| Empresarial | 149.900 | 1.499.000 | 1.000 | 30 |

Cobro no automatizado: las suscripciones se gestionan a mano. [V] `PRODUCTION_CHECKLIST.md` §9

## 7. Identidad visual [V] `frontend/src/app/globals.css`, `frontend/src/components/logo.tsx`
- **Logo:** tipográfico en código: cuadrado redondeado azul eléctrico `#1D4ED8` con "V" blanca + "Vence" (navy) "360" (esmeralda). No hay archivo de imagen (`frontend/public/` vacío).
- **Colores:** navy `#0B2545` (900), `#071A33` (950), `#0F2A4F` (800), `#13315C` (700); azul eléctrico `#1D4ED8` (600) / `#2563EB` (500); esmeralda `#10B981`; fondos slate. Modo oscuro disponible.
- **Tipografía:** Inter Variable.
- **Tono:** profesional B2B, colombiano, sin testimonios ni cifras inventadas (política explícita en `docs/PROGRESS.md`).

## 8. Ejecución local [V] `README.md`
```bash
cp .env.example .env       # cambiar SECRET_KEY y contraseñas de ejemplo
docker compose up -d --build
docker compose exec backend python -m app.cli.seed_demo   # datos ficticios
# App: http://localhost · API: http://localhost/api/v1/docs · Mailpit: http://localhost:8025
```
Cuentas demo en el dominio reservado `empresademo.example`; contraseña desde `DEMO_PASSWORD`. No se ejecutó en esta revisión.

## 9. Riesgos técnicos
1. Todo el desarrollo ocurrió el 2026-12-13: el MVP no ha sido validado con usuarios reales. [V] `git log`
2. Requiere Docker para correr localmente (más pesado para capturas automáticas). [V]
3. Refresh token en `localStorage` (ADR-006, revisar antes de producción). [V] `docs/PROGRESS.md`
4. Límite de registros por IP afecta E2E repetidos. [V] `docs/PROGRESS.md`
5. Textos legales son borradores. [V]

## 10. Preparación comercial
**Media.** El producto está completo para demostraciones con datos ficticios y tiene landing, planes y formulario de demo. Falta todo lo de la checklist de producción (dominio, TLS, correo real, respaldos, legal) antes de recibir clientes. **[P]** Publicidad orientada a "solicita una demostración" o lista de espera es coherente con el estado actual.
