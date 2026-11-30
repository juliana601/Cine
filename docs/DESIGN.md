# VELVET — decisiones del catálogo
## Aprobado
**Tipo de catálogo: Universo cinematográfico.** Incluirá películas clásicas, contemporáneas y populares, así como estrenos y cine artístico de diferentes géneros.

Experiencia de catálogo de películas cinematográfica clásica, editorial, altamente interactiva e inmersiva, no copia de Netflix. Inspiración visual (no afirmaciones sobre código original):
1. IMMERSIO: exposición de pósteres en perspectiva y reflejos.
2. The Symphony of Vines: atmósfera cálida, texturas, partículas e iluminación.
3. MOVIE: título serif monumental, telón rojo y negro.
4. 601: sala y pantalla tridimensional, tipografía superpuesta y perspectiva.
5. SIENA: composición editorial, fotogramas y estética de entradas de cine.
Ver archivos en referencias-visuales/ numerados 01–05. No usar como imágenes finales.
**Identidad:** VELVET. Dirección tipográfica A: Bodoni Moda como serif clásica monumental para títulos y Manrope como sans serif secundaria.

**Paleta Cinematic Hybrid:** #090909 fondo negro, #62111D borgoña, #D72838 rojo, #B99A65 dorado envejecido, #F3ECDD blanco cálido.
Hero aprobado: A Behind the Curtain → B Beyond the Screen → C Cinematic Universe, secuencia continua mediante scroll, escenarios 3D reales y transiciones perceptibles. Ver STORYBOARD.md.

### Funcionalidades aprobadas
- **Navegación y exploración:** menú cinematográfico desplegable, galería tridimensional interactiva, buscador de películas y filtros por género, año y valoración.
- **Descubrimiento:** películas populares y estrenos, recomendaciones similares, «¿Qué quieres sentir hoy?» para descubrir películas según emociones y «Película aleatoria — Sorpréndeme».
- **Ficha cinematográfica individual:** sinopsis, valoraciones, reparto, director y reproducción de tráilers.
- **Datos y favoritos:** TMDB como fuente de información de películas y lista de favoritos almacenada en `localStorage`.

**Fuera de alcance:** registro, inicio de sesión, reseñas de usuarios y reproducción de películas completas.

## Pendiente de decisión
La selección exacta de películas protagonistas de la galería 3D sigue pendiente. Se mantiene la propuesta de una selección especial para la escena C, independiente del catálogo general.

También quedan por concretar el logotipo, el diseño definitivo de la galería, las fichas y la navegación, así como los efectos y recursos visuales.

## Propuesta técnica
Next.js/React, Three.js/R3F, GSAP/ScrollTrigger, CSS. Complementos bajo justificación: Drei, Lenis, GLSL, postprocesado, Motion, Blender. Validar compatibilidad. Acceso directo al catálogo y fallback accesible propuestos como requisitos de usabilidad; no implican reemplazo del hero principal.
