# VELVET — catálogo cinematográfico

Entrega de desarrollo integrada sobre el proyecto original. Conserva la Skill `.opencode/skills/cinematic-frontend`, la documentación, fuentes Bodoni Moda y Manrope y texturas del telón. No requiere OpenCode para ejecutar el sitio.

## Abrir en Windows

**Si ya tienes `C:\proyectos\Cine` con sus dependencias:** detén el servidor (`Ctrl+C`), haz una copia de seguridad y extrae el contenido del ZIP dentro de esa carpeta, aceptando reemplazar los archivos del proyecto. Conserva `node_modules`, no se añadieron dependencias. Desde la terminal:

```powershell
cd C:\proyectos\Cine
npm run dev
```

Abre http://localhost:3000 (o el puerto que muestre Next.js).

**Si extraes en una carpeta nueva:** ejecuta `npm ci` una vez antes de `npm run dev`. Requiere Node.js >=22 y npm >=10.5.1, según el `package.json` existente. El ZIP no incluye `node_modules` ni `.next`.

## Activar TMDB

1. Entra a https://www.themoviedb.org/settings/api con tu cuenta. Solicita el acceso de desarrollador si todavía no lo tienes y acepta sus términos.
2. Copia `.env.example` a `.env.local` (en la raíz, junto a `package.json`), por ejemplo en PowerShell: `Copy-Item .env.example .env.local`.
3. Abre `.env.local` y pega tu **API Read Access Token** después de `TMDB_READ_TOKEN=`. No lo compartas ni lo subas al repositorio. Como alternativa, se admite `TMDB_API_KEY`.
4. Reinicia `npm run dev`. La aplicación utiliza `/api/movies` para consultar TMDB desde el servidor; el token no se envía al cliente.

Sin token, aparece una vista previa explícita con nueve películas reales propuestas, referencias públicas a sus pósteres y fichas limitadas. Si no se descargan las imágenes, se muestra una carátula tipográfica provisional. No se inventan valoraciones, tráilers ni estrenos. Con TMDB activo, las consultas, fichas y recursos disponibles proceden de la API. Los tráilers dependen de su disponibilidad en YouTube/TMDB. La selección de nueve películas de la galería sigue siendo una propuesta pendiente de aprobación; no es el límite del catálogo.

## Funcionalidades

- Hero A+B+C con un Canvas y timeline GSAP/ScrollTrigger, `scrub: .75`: telón real conservado, sala 3D con cámara y pantalla, transición hacia exposición de pósteres.
- Galería 3D con selección, arrastre horizontal, flechas y enlace a ficha. Reflejos aproximados mediante geometrías espejadas, no simulación física. Salto directo al catálogo y alternativa sin WebGL / movimiento reducido.
- Menú, búsqueda, filtros, populares, estrenos, paginación y fichas en `/pelicula/[id]` con reparto, director, recomendaciones y tráiler si existe.
- Emociones asociadas a géneros cinematográficos (no clasificación psicológica), selección aleatoria y favoritos guardados en este navegador mediante localStorage.
- Transiciones entre fichas con máscara y póster de origen, alternativa de movimiento reducido.
- Español, identidad Cinematic Hybrid. Los logotipos/eslóganes finales no se han inventado.

## Verificación local

```powershell
node scripts/check-preview.cjs
npm run build
```

La comprobación del script usa datos de muestra y respuestas simuladas de TMDB, no una conexión real ni pruebas de navegador. La compilación independiente de los componentes pasó en el entorno de trabajo; el build completo de Next.js no pudo ejecutarse allí por falta del binario SWC de Linux y acceso DNS al registro de npm. El navegador de ese entorno bloqueó las URLs locales. Por ello aún deben verificarse visualmente B y C, rendimiento/FPS, arrastre, continuidad/reversibilidad, móvil real y conexión TMDB desde tu computador. No se han publicado cambios.

## Créditos

TMDB: https://www.themoviedb.org/ — This product uses the TMDB API but is not endorsed or certified by TMDB. Uso no comercial según términos de TMDB; el logotipo enlazado corresponde al recurso público de la marca. Las imágenes de películas pertenecen a sus titulares. Texturas de terciopelo Poly Haven CC0, fuentes con licencias OFL conservadas. Ver `docs/PROGRESS.md` y `docs/PRUEBAS-ENTREGA.md`.
