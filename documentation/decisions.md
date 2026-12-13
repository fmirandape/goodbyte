# Decisiones técnicas

| id | Fecha | Decisión | Estado |
|---|---|---|---|
| D-01 | 2026-12-13 | El workspace vive fuera de los repos de producto, en `/mnt/project-files/goodbyte/`. | Vigente |
| D-02 | 2026-12-13 | Catálogo = `products/catalog.json` (índice) + un `products/<id>.json` y un `products/<id>.md` por producto. Plantilla en `products/_template.json`. | Vigente |
| D-03 | 2026-12-13 | Los repos de producto se leen sin modificarlos. CanchaGo se leyó desde el Mac en modo solo lectura porque su código no está en `fmirandape/Canchago`. | Vigente |
| D-04 | 2026-12-13 | Toda afirmación se marca [V] verificado (con archivo), [S] supuesto o [P] propuesta. | Vigente |
| D-05 | 2026-12-13 | Propuesta: crear un repo privado `fmirandape/goodbyte` para versionar el workspace y el motor. | Propuesta, pendiente de aprobación |
| D-06 | 2026-12-13 | Motor de marketing con Playwright + plantillas HTML/CSS + FFmpeg; Remotion como opción futura. | Aprobada por Farith |
| D-07 | 2026-12-13 | En la publicidad el producto se llama CanchaGo, aunque el código diga GoBall. | Decidida por Farith |
| D-08 | 2026-12-13 | La generación oficial corre en la Mac de Farith; el desarrollo y las pruebas del motor se hacen en la nube. | Decidida por Farith |
| D-09 | 2026-12-13 | Reel animado cuadro a cuadro con Playwright (animaciones CSS controladas por tiempo) y unido con FFmpeg (xfade); 4 escenas, ~17,5 s, sin audio. | Vigente |
| D-10 | 2026-12-13 | Los textos viven en `marketing/campaigns/<id>.json`, separados de la configuración del producto, y solo usan funciones verificadas. | Vigente |
