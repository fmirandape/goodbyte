# CanchaGo — ficha de producto

Última revisión: 2026-12-13 · Configuración: [canchago.json](canchago.json)

Leyenda: **[V]** verificado en el código (con archivo) · **[S]** supuesto · **[P]** propuesta.

## 1. Identificación
- **Nombre:** CanchaGo en el brief; **GoBall** en el código actual. [V] `app.json` (`"name": "GoBall"`), `package.json` (`"name": "goball"`), commit `6e036ce Rename app from CanchaGo to GoBall`.
- **Repositorio:**
  - `github.com/fmirandape/Canchago`: solo tiene `.DS_Store`, `.claude/` y un gitlink vacío a `CanchaGo` (sin `.gitmodules`). El código **no** está ahí. [V]
  - Código real en el Mac: `/Users/farithmiranda/Proyectos/Claude/CanchaGo`, con remote `https://github.com/fmirandape/GoBall.git`, rama `main`, 3 commits (último: `c291eed Add Vercel config for web deployment`). Cambio local sin commit en `.gitignore`. [V] `git log`, `git remote -v`, `git status`.
  - El repo `fmirandape/GoBall` no fue consultado desde GoodByte (fuera del acceso de esta sesión). [V]

## 2. Descripción, objetivo y público
- **Descripción:** app para buscar y reservar canchas deportivas (fútbol, basketball, pádel) con un modo para dueños. [V] `constants/index.ts` (SPORTS), `app/(auth)/welcome.tsx`.
- **Tagline en código:** "Reserva tu cancha en segundos". [V] `app/(auth)/welcome.tsx`
- **Público:** "Soy Jugador — Reserva canchas cerca de ti" y "Soy Dueño — Gestiona tus canchas". [V] `app/(auth)/welcome.tsx`
- **Mercado geográfico:** no definido. Los datos de ejemplo están en Buenos Aires con precios en USD y teléfonos +54. [V] `data/courts.ts`, `constants/index.ts`. Que el mercado objetivo sea Argentina es **[S]**.
- **Propuesta de valor:** jugadores reservan y pagan en pocos pasos; dueños ven reservas, ocupación e ingresos. **[S]** derivada de las pantallas; no hay documento de producto.

## 3. Stack y arquitectura [V] `package.json`, `app/_layout.tsx`
- Expo SDK 55, React Native 0.83, React 19.2, TypeScript 5.9, expo-router (rutas por archivos, `typedRoutes`), react-native-web.
- Estado global con React Context (`context/AppContext.tsx`); datos en memoria desde `data/courts.ts`.
- TanStack Query instalado y montado, pero no hay llamadas a API.
- Dependencias instaladas sin uso visible: `react-native-maps`, `expo-location`, `@gorhom/bottom-sheet`, `async-storage`.
- Despliegue web preparado para Vercel (`vercel.json`: `npx expo export --platform web` → `dist/`). Existe `.vercel/` local; **no se verificó** una URL pública.
- **Arquitectura:** solo cliente; sin backend, sin base de datos, sin autenticación real.

## 4. Rutas y pantallas [V] `app/`
| Ruta | Pantalla |
|---|---|
| `/` | Redirige a `/(auth)/welcome` |
| `/(auth)/welcome`, `/login`, `/register` | Bienvenida con selector de modo, login, registro |
| `/(user)/explore` | Explorar: búsqueda, filtro por deporte, destacadas |
| `/(user)/reservations` | Mis reservas, con cancelación |
| `/(user)/profile` | Perfil del jugador |
| `/court/[id]` | Detalle de cancha |
| `/booking/[id]` | Reserva en pasos: horario → confirmación → pago → éxito con código QR (texto) |
| `/(owner)/dashboard` | Panel: ingresos de la semana, reservas de hoy, ocupación, mis canchas |
| `/(owner)/courts` | Mis canchas (agregar es demo) |
| `/(owner)/calendar` | Reservas por día |
| `/(owner)/finances` | Finanzas por periodo y deporte, últimos pagos |
| `/(owner)/profile` | Perfil del dueño |

## 5. Funcionalidades
**Implementadas como interfaz con datos simulados [V]:** todo lo de la tabla anterior. El login acepta cualquier dato tras 1 s (`AppContext.tsx`); Google y Apple llaman al mismo login simulado; el pago espera 2 s y genera `paymentId: MP-<timestamp>` (`app/booking/[id].tsx`); "Cancha agregada (demo)" (`app/(owner)/courts.tsx`); cifras como "+23%" y "+18%" están fijas en el código.

**Pendientes [V por ausencia en el código]:** backend y base de datos, autenticación real, pagos reales, mapa (estado `viewMode: 'map'` sin vista), geolocalización, persistencia, notificaciones, logo propio.

## 6. Modelo de negocio
No hay planes, comisiones ni suscripciones en el código. [V] Cualquier modelo (comisión por reserva, suscripción del dueño) es **[S]**.

## 7. Identidad visual [V] `constants/colors.ts`, `app/_layout.tsx`, `app.json`
- **Logo:** no hay logo propio. En la bienvenida se usa el emoji ⚽ sobre degradado verde; `assets/icon.png` es el ícono por defecto de la plantilla Expo.
- **Colores:** primario `#10B981` (verde esmeralda), oscuro `#059669`, claro `#D1FAE5`, secundario `#F59E0B` (ámbar), fondo oscuro `#0F172A`, fondo `#F8FAFC`; modo dueño `#8B5CF6` (violeta); por deporte: fútbol `#10B981`, basketball `#F97316`, pádel `#8B5CF6`. Degradado de bienvenida `#0F172A → #1E3A5F → #0F172A`. Splash `#0F172A`.
- **Tipografía:** Inter 400/600/700.
- **Imágenes:** fotos de canchas desde `images.unsplash.com` (requieren internet; revisar la licencia de Unsplash antes de usarlas en publicidad).

## 8. Ejecución local [V] `package.json`, `.claude/launch.json`
```bash
cd /Users/farithmiranda/Proyectos/Claude/CanchaGo
npm install            # node_modules ya existe en el Mac
npx expo start --web --port 8081
# http://localhost:8081
```
No se ejecutó en esta revisión.

## 9. Riesgos técnicos
1. El repo que GoodByte tiene registrado (`Canchago`) no contiene el código; el código vive en el Mac y en `GoBall`. Riesgo de pérdida y de confusión. [V]
2. Nombre del producto inconsistente (CanchaGo vs GoBall). [V]
3. Sin backend: todo lo que se muestre en publicidad es un prototipo. [V]
4. Imágenes de terceros (Unsplash) y emojis como logo. [V]
5. Sin pruebas, sin CI, sin README. [V]
6. Cambio sin commit en `.gitignore`. [V]

## 10. Preparación comercial
**Baja.** Sirve para mostrar el concepto (capturas de interfaz), no para vender: no hay reservas reales, pagos ni cuentas. Publicidad basada en él debe presentarse como "próximamente" o "demo", no como servicio disponible. **[P]**
