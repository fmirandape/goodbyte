# CanchaGo — ficha de producto

Última revisión: 2026-12-14 · Configuración: [canchago.json](canchago.json)

Leyenda: **[V]** verificado en el código (con archivo) · **[S]** supuesto · **[P]** propuesta.

> Corrección 2026-12-14: la versión anterior de esta ficha describía GoBall, un prototipo Expo descartado. GoBall no se usa ni se consulta (Farith). Todo lo de abajo sale del repo real.

## 1. Identificación
- **Repositorio:** `github.com/fmirandape/canchago`, rama de desarrollo `claude/responsive-web-version-FRjyf`; producción en la rama `gh-pages`. [V] `CLAUDE.md` del repo.
- **URL:** https://canchago.com.co (GitHub Pages + Cloudflare). [V] `CLAUDE.md`, `sitemap.xml`.
- **Mercado:** Bogotá, Colombia; precios en COP; 20 localidades de Bogotá. [V] `index.html`, `buscar.html`.

## 2. Qué hace [V]
- **Dueños:** registro en 3 pasos (`registro.html`), login con correo o Google (`login.html`), panel (`panel.html`) con reservas e ingresos de hoy, ocupación de la semana, próxima reserva, bloqueo de turnos, secciones Reservas, Calendario, Mi Cancha (datos, foto, "Tu link público") y Ayuda.
- **Jugadores:** búsqueda con filtros (`buscar.html`), página pública por cancha (`cancha.html?slug=`) con turnos por día, reserva y pago con PSE, Nequi o tarjeta vía Wompi, código `CGO-XXXXX` y correo de confirmación.
- **Otros:** lista de espera, política de privacidad (Ley 1581), cabeceras de seguridad, límite de peticiones en el pago.

## 3. Stack [V]
HTML/CSS/JS sin framework · Supabase (Auth, Postgres con RLS, Storage, Edge Functions `generar-pago` y `wompi-webhook`) · Wompi (sandbox) · Resend · GitHub Pages + Cloudflare · Inter.

## 4. Modelo de negocio [V] `index.html`
Plan Gratis (5% por reserva, 30 días de prueba), Básico $49.900 COP/mes (0%), Pro $89.900 COP/mes (hasta 5 canchas). CanchaGo cobra vía Wompi y transfiere el 95% al dueño.

## 5. Identidad visual [V]
Fondo `#0a0f1e`, tarjetas `#111827`, verde `#22c55e` / `#16a34a`, texto `#f9fafb`, Inter. Logo: ⚽ + "CanchaGo" en verde.

## 6. Pendiente o a tener en cuenta
- Wompi sigue en modo sandbox. [V]
- Las reseñas de `cancha.html` (4.8, 62 reseñas, comentarios) son fijas en el código: no se muestran en anuncios. [V]
- `buscar.html` completa la lista con 12 canchas de ejemplo fijas. [V]
- La web dice "30 días gratis" y el banner "3 meses": Farith eligió **30 días** para los anuncios (2026-12-14). Falta alinear la web.
- El enlace corto `canchago.com.co/<cancha>` y la página con todas las canchas de un dueño se construyen en otro hilo. El panel ya muestra "Tu link público". [V]

## 7. Capturas para marketing
Se sirve el repo como sitio estático y Playwright responde las lecturas de Supabase con datos **inventados** (`products/demo/canchago-supabase.json`, motor `marketing/engine/src/mock.ts`). Toda escritura, Auth remoto, Storage y pagos se bloquean: nada llega a producción. Hora fija 15:30 (Bogotá).
