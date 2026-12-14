# Propuesta: campañas de expectativa (teaser)

Estado: **propuesta, pendiente de aprobación de Farith**. Fecha: 2026-12-14.

Objetivo: generar curiosidad antes del lanzamiento, revelando el producto por partes. Igual que el resto del material: capturas reales, datos ficticios, textos en español, sin inventar funciones ni publicar automáticamente.

## Concepto común: "revelar por partes"
Cuatro piezas por producto, publicadas en orden durante unas dos semanas (propuesta: lunes y jueves):

| # | Pieza | Qué muestra | Marca visible |
|---|---|---|---|
| 1 | La pregunta | Solo texto sobre el problema del cliente | No |
| 2 | Pista 1 | Un detalle real de la interfaz, ampliado y parcialmente desenfocado | No (solo colores) |
| 3 | Pista 2 | Otro detalle real, menos desenfocado | Solo el isotipo |
| 4 | Revelación | Nombre, logo, lema y captura completa, con "Próximamente" | Sí |

Luego, el lanzamiento usa las 4 imágenes y el reel que ya existen.

## Formatos por pieza
- Feed 1080×1350 (4:5) y historia 1080×1920 (9:16): **8 PNG por producto**.
- Un reel teaser de 4 escenas (las mismas 4 piezas), 1080×1920, 30 fps, ~12 s (3 s por escena).
- Texto para cada publicación (caption.txt).

## CanchaGo (tono deportivo, cercano)
1. **Pregunta:** "¿Cuántos mensajes necesitas para armar un partido?" · "Algo está por cambiar."
2. **Pista 1** (detalle de la grilla de horarios con 16:00 seleccionado): "Tu horario. Tu cancha."
3. **Pista 2** (detalle de la reserva confirmada con "Ver QR"): "Reservar va a ser así de simple."
4. **Revelación:** "CanchaGo · Reserva tu cancha en segundos" · "Próximamente. Síguenos."
Canales sugeridos [P]: Instagram y TikTok.

## Vence360 (tono profesional B2B)
1. **Pregunta:** "¿Sabes qué vence este mes en tu empresa?" · "Pronto lo sabrás antes de que pase."
2. **Pista 1** (detalle del semáforo Vencido / Crítico / En alerta): "Cada fecha, con su color."
3. **Pista 2** (detalle de la campana de alertas y la bandeja): "Te avisamos antes de que se venza."
4. **Revelación:** "Vence360 · Controla tus vencimientos. Protege tu negocio." · "Próximamente, para empresas en Colombia."
Canales sugeridos [P]: LinkedIn e Instagram.

## Qué necesita el motor
- Nuevas plantillas: `question` (solo texto, sin marca), `glimpse` (recorte ampliado de una captura con desenfoque y viñeta; recibe la zona a recortar) y una variante de `cta` con captura.
- Archivo de campaña separado: `marketing/campaigns/<id>-expectativa.json`.
- Comando: `npm run marketing:teaser -- --product=<id>` (imágenes en 2 formatos + reel + textos), salida en `marketing/output/<id>/<fecha>/expectativa/`.
- Reutiliza las capturas existentes; no hace falta volver a levantar Vence360 salvo que se pida una zona nueva.

## Preguntas para Farith
1. ¿Hay fecha de lanzamiento? Con fecha, la pieza 3 puede llevar cuenta regresiva ("Faltan 7 días").
2. ¿Hay cuentas en redes o un enlace para el llamado a la acción ("Síguenos en @…")? Si no, se deja "Síguenos para enterarte".
3. ¿La revelación muestra el nombre o lo dejamos para el lanzamiento?
