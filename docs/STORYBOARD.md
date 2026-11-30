# Storyboard — hero A+B+C
Secuencia aprobada en concepto; tiempos y geometrías siguientes son propuesta de prototipo, no diseño definitivo. Usar una escena persistente o continuidad equivalente demostrable. Progreso p de 0 a 1, reversible.
## A — Behind the Curtain (p 0–0.32, propuesta)
Inicio: telón borgoña 3D con pliegues y luz dramática, título serif gigante por delante, negro como base. Scroll: apertura lateral de cortinas, deformación visible de tela, título se separa/transforma y deja libre la vista. Cursor: offset de luz o cámara sutil y acotado. Final: pantalla/sala revelada, sin salto.
## B — Beyond the Screen (p 0.32–0.65, propuesta)
Cámara avanza por sala oscura hacia pantalla de cine, perspectiva y profundidad reales. Pantalla aumenta en encuadre; transición por máscara/disolución o portal a galería, no corte arbitrario. Mantener orientación y continuidad con A/C. Cursor no debe interrumpir recorrido.
## C — Cinematic Universe (p 0.65–1, propuesta)
Pósteres en espacio 3D con profundidad y reflejos, distribuidos en perspectiva. Al llegar, habilitar exploración, hover, selección y arrastre sin conflicto con scroll; iluminación dinámica propuesta. Detalle exacto de disposición y datos pendiente. Al salir de hero, liberar scroll y permitir catálogo normal. Fichas y transiciones específicas aún pendientes.
## Aceptación
Apertura y movimiento de título visibles; cámara realmente cambia de posición; pantalla conecta escenas; pósteres son objetos 3D interactivos; scroll hacia arriba revierte secuencia; sin parpadeos ni objetos atravesados accidentalmente. Probar resize, teclado, móvil, movimiento reducido y acceso directo. Cada escena requiere revisión visual humana antes de aprobar. No sustituir con imagen estática en modo principal.

## Implementación integrada provisional
La timeline conserva el tramo del telón aproximadamente en el primer tercio, desplaza una cámara real por la sala y hacia una pantalla que se disuelve para descubrir una exposición 3D en profundidad. Último tramo reservado a la galería, con arrastre horizontal, flechas y selección por raycasting. La selección concreta de películas, tiempos, materiales de la sala, encuadres y reflejos siguen sujetos a revisión humana. El acceso directo y la alternativa HTML se conservan. No se ha validado el recorrido en navegador todavía.
