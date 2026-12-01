# VELVET — Corrección integrada de estabilidad

## Instalación
Extraer el ZIP dentro de la carpeta existente de Cine, reemplazando archivos. Conservar `.env.local` y `.git`. No se incluyen dependencias, caché `.next` ni credenciales. Detener `npm run dev` antes de reemplazar y ejecutar de nuevo. Si el navegador había bloqueado WebGL, cerrar las pestañas de VELVET y reiniciar el navegador.

## Cambios
- Un catálogo persistente en el layout: la navegación interna no desmonta ni recrea el Canvas.
- El bucle de renderizado se pausa fuera de pantalla, en fichas y con la pestaña oculta.
- La restauración de WebGL se espera en el mismo contexto; si no es posible, queda el catálogo accesible con un botón de reintento mediante recarga. No se fuerza la pérdida del contexto ni se crean contextos de prueba.
- Una sola timeline de GSAP/ScrollTrigger; los saltos explícitos sincronizan scroll, estado, cámara y título. Las tres escenas y el scroll reversible se conservan.
- El cine selecciona una película con backdrop disponible; usa una imagen de respaldo de la colección si la selección no tiene backdrop. Si la red no sirve la imagen, conserva la pantalla de respaldo.
- Se limita el DPR a 1 y se reduce la resolución de las texturas de reverso a 512 × 768. El efecto de luz difusa, los giros, los favoritos y las tarjetas de emociones permanecen.
- Se conserva el favicon por convención `src/app/icon.svg` y se elimina la declaración redundante.

## Verificación
Se validaron 29 archivos JavaScript/JSX con el parser de TypeScript y se compiló el frontend con webpack usando las dependencias originales y adaptadores de prueba para el enrutador de Next. No equivale a `next build` ni a una ejecución completa en Next.js. El navegador de este entorno bloqueó las navegaciones de prueba; no se pudo comprobar la recuperación gráfica, los movimientos ni TMDB en vivo. No se garantiza la resolución de un fallo de GPU o del controlador del navegador.

## Prueba local antes de publicar
1. Abrir la página desde el inicio: telón cerrado y título VELVET.
2. Desplazarse lentamente por telón, cine y galería; regresar con la rueda.
3. Pulsar Volver al telón desde la galería y desde el menú.
4. Abrir una ficha y volver al catálogo y al telón varias veces.
5. Comprobar pantalla del cine, pósteres, iluminación difusa, emociones, favoritos y tráilers.
6. Ejecutar `npm run build` antes de subir los cambios a GitHub/Vercel.
