# Propuesta: campañas de expectativa (teaser)

Estado: **aprobada por Farith e implementada** (`npm run marketing:teaser -- --product=<id>`). Fecha: 2026-12-14.

## Respuestas de Farith (2026-12-13, hora de Colombia)
- No hay fecha de lanzamiento: la campaña arranca para conseguir el **primer cliente**, así que no lleva cuenta regresiva.
- El llamado a la acción es **pedir una demo**.
- Aún no hay redes: se crearán cuentas nuevas en **Instagram y TikTok**. Mientras no existan los usuarios, el llamado dice "Escríbenos por mensaje directo" sin @.

Objetivo: generar curiosidad antes del lanzamiento, revelando el producto por partes. Igual que el resto del material: capturas reales, datos ficticios, textos en español, sin inventar funciones ni publicar automáticamente.

## Concepto común: "revelar por partes"
Cuatro piezas por producto, publicadas en orden durante unas dos semanas (propuesta: lunes y jueves):

| # | Pieza | Qué muestra | Marca visible |
|---|---|---|---|
| 1 | La pregunta | Solo texto sobre el problema del cliente | No |
| 2 | Pista 1 | Un detalle real de la interfaz, ampliado y parcialmente desenfocado | No (solo colores) |
| 3 | Pista 2 | Otro detalle real, menos desenfocado | Solo el isotipo |
| 4 | Revelación | Nombre, logo, lema y captura completa y llamado "Prueba gratis 2 meses" | Sí |

Luego, el lanzamiento usa las 4 imágenes y el reel que ya existen.

## Formatos por pieza
- Feed 1080×1350 (4:5) y historia 1080×1920 (9:16): **8 PNG por producto**.
- Un reel teaser de 4 escenas (las mismas 4 piezas), 1080×1920, 30 fps, 15,5 s.
- Texto para cada publicación (caption.txt).

## CanchaGo (tono deportivo, cercano)
1. **Pregunta:** "¿Cuántos mensajes necesitas para armar un partido?" · "Algo está por cambiar."
2. **Pista 1** (detalle de la grilla de horarios con 16:00 seleccionado): "Tu horario. Tu cancha."
3. **Pista 2** (detalle de la reserva confirmada con "Ver QR"): "Reservar va a ser así de simple."
4. **Revelación:** "CanchaGo · Reserva tu cancha en segundos" · "¿Tienes canchas? Escríbenos por mensaje directo y solicita tu prueba gratis de 2 meses."
Canales: Instagram y TikTok. El primer cliente sería un dueño de canchas, por eso la revelación le habla a él.

## Vence360 (tono profesional B2B)
1. **Pregunta:** "¿Sabes qué vence este mes en tu empresa?" · "Pronto lo sabrás antes de que pase."
2. **Pista 1** (detalle del semáforo Vencido / Crítico / En alerta): "Cada fecha, con su color."
3. **Pista 2** (detalle de la campana de alertas y la bandeja): "Te avisamos antes de que se venza."
4. **Revelación:** "Vence360 · Controla tus vencimientos. Protege tu negocio." · "Escríbenos por mensaje directo y solicita tu prueba gratis de 2 meses."
Canales: Instagram y TikTok.

## Qué necesita el motor
- Nuevas plantillas: `question` (solo texto, sin marca), `glimpse` (recorte ampliado de una captura con desenfoque y viñeta; recibe la zona a recortar) y una variante de `cta` con captura.
- Archivo de campaña separado: `marketing/campaigns/<id>-expectativa.json`.
- Comando: `npm run marketing:teaser -- --product=<id>` (imágenes en 2 formatos + reel + textos), salida en `marketing/output/<id>/<fecha>/expectativa/`.
- Reutiliza las capturas existentes; no hace falta volver a levantar Vence360 salvo que se pida una zona nueva.

## CanchaGo: dos públicos (Farith, 2026-12-14)
Farith separó CanchaGo en dos campañas porque son públicos distintos:
- **Dueños y emprendedores** (`canchago-expectativa-duenos.json`, se lanza ya): "¿Sigues tomando reservas por WhatsApp y en un cuaderno?" → pista calendario → pista panel → "Tus clientes reservan solos. Tú lo ves todo." + "Prueba gratis 2 meses".
- **Jugadores** (`canchago-expectativa-jugadores.json`, se lanza con el primer dueño cliente porque hoy no hay canchas reales): "¿Otra app más solo para reservar una cancha?" → pista horarios → pista reserva → "Busca tu cancha y resérvala desde el navegador".
- [V] Hoy: CanchaGo funciona en el navegador y cada cancha tiene su página (`/court/[id]`) para reservar sin instalar nada (prototipo con datos simulados).
- [V por ausencia] No existe el enlace o página propia de cada dueño; el botón de compartir de la cancha no hace nada. Farith decidió ofrecerlo en los anuncios sin "Próximamente" (2026-12-14). **Es funcionalidad por construir en CanchaGo antes de entregar al primer cliente.**

## Pendiente
- Campaña de jugadores: al lanzarla, poner en la pieza 4 (`note`) el enlace de reservas del primer cliente.
- Cuando existan las cuentas, poner el @ en `marketing/campaigns/<id>-expectativa.json` y regenerar.
- Supuesto [S]: la revelación muestra el nombre del producto (es necesario para pedir la demo).
