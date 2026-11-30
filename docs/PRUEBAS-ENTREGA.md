# Verificación de la entrega integrada

## Ejecutado en el entorno de trabajo

- Análisis de sintaxis de todos los 27 archivos JS/JSX de `src/` mediante Babel: correcto.
- Empaquetado independiente Webpack/Babel con las dependencias reales del ZIP y adaptadores exclusivos del arnés para Next/link, navegación y carga dinámica: correcto. Esto comprueba resolución de módulos/JSX, no la compilación completa de Next.
- Prueba de la función GET de la ruta API con datos de vista previa y con fetch simulado: 18 casos superados. El script portable está en `scripts/check-preview.cjs`.
- Build real de Next: bloqueado por binario SWC específico de Windows en el ZIP y fallo de DNS EAI_AGAIN al descargar el binario Linux. No se instaló ninguna dependencia nueva en el paquete entregado.
- Navegador: el intento con Chromium y servidor local fue bloqueado por la política del navegador (`ERR_BLOCKED_BY_ADMINISTRATOR`). No se eludió la restricción. No se generaron capturas de B/C ni medidas de FPS.

## Pendiente en Windows

Ejecutar `npm run build` y `npm run dev`. Probar: inicio, apertura lenta y rápida, inversión de scroll, recorrido cámara sin colisiones, transición pantalla, selección y arrastre en C, acceso directo por menú/teclado, movimiento reducido y móvil; búsqueda, filtros, favoritos tras recargar, fichas y regreso, tráilers, emociones, azar y paginación. Medir FPS en GPU real. Con token TMDB, confirmar carga de datos, pósteres oficiales, créditos y tráilers disponibles; comprobar estados de fallo y logotipo de atribución.

## Fuente de datos y recursos de vista previa

La vista previa contiene metadatos de muestra no actualizados en vivo. Los nueve títulos son una selección provisional basada en la conversación. Se incluyen enlaces públicos documentados de pósteres, no se garantiza que cada archivo permanezca disponible. Si la imagen falla se muestra una carátula provisional. Con la API activa se reemplazan por los datos actuales de TMDB.

Documentación oficial de TMDB:
- https://developer.themoviedb.org/docs/getting-started
- https://developer.themoviedb.org/docs/authentication-application
- https://developer.themoviedb.org/docs/image-basics
- https://developer.themoviedb.org/docs/faq
- https://developer.themoviedb.org/reference/discover-movie

Rutas públicas de imágenes de la selección, documentadas en ejemplos y conjuntos de datos públicos (se consultan en el CDN de TMDB, no son metadatos de una llamada en vivo):
- Interstellar: https://notes.nicolasdeville.com/python/library-tmdbv3api/
- Dune: Parte dos: https://git.hisp.no/profilarr/dictionarry/src/commit/feafb4f3aa15237af8299d817250f4045c658ecb/ops/73.add-6-movie-test-cases.sql
- The Batman: https://stackoverflow.com/questions/74798452/undefinded-is-not-an-object
- El cisne negro: https://huggingface.co/datasets/JJTsao/Movie-Vector-Weaviate/viewer/default/train?p=9
- El gran hotel Budapest: https://huggingface.co/datasets/Pankaj121212/dataset/blob/main/.ipynb_checkpoints/movies-checkpoint.csv
- Blade Runner 2049: https://in-out.sakura.ne.jp/tmdb/detail.php?serial=16872
- El resplandor: https://huggingface.co/datasets/ada-datadruids/regression_dataset_tmdb/viewer
- La La Land: https://music.x0.com/tmdb/detail.php?serial=26421
- Oppenheimer: https://stackoverflow.com/questions/77460867/recyclerview-with-api-and-json-android-studio-cant-fetch-all-the-data

La pantalla de la sala muestra un fotograma de la película principal si está disponible, o una composición tipográfica propia. El logotipo de atribución TMDB enlaza a su recurso público oficial citado en https://github.com/FortAwesome/Font-Awesome/issues/17780. No fue posible probar su descarga. No se usaron las capturas de referencia como imágenes finales.

## Salida de la prueba de datos

```text
OK: galería provisional con nueve películas
OK: búsqueda por título
OK: búsqueda por título original
OK: filtros género/año
OK: sin valoraciones inventadas en vista previa
OK: detalle y recomendaciones
OK: película aleatoria
OK: no inventa estrenos
OK: géneros
OK: validación de ID
OK: validación de modo
OK: detalle inexistente
OK: TMDB simulado: filtros, contenido adulto y secreto en servidor
OK: TMDB simulado: créditos, tráiler y recomendaciones
OK: TMDB simulado: selección de galería
OK: TMDB simulado: búsqueda
OK: TMDB simulado: estrenos
OK: TMDB simulado: manejo de error sin filtrar token
TOTAL 18
```
