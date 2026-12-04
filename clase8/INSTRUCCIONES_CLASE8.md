# MDMA 022 · Clase 8 · Laboratorio en vivo (Inferencia sobre la media)

## 1. Enlace para los profesores (GitHub Pages)
Una vez subido a `main`, comparte este enlace al inicio de la sesión:

`https://echandia.github.io/mdma022-laboratorio/clase8/`

*(Si quieres abrir una sala distinta a `CLASE8`, agrega `?sala=OTROCODIGO` al final del enlace).*

## 2. Qué incluye la plataforma
- **Cinco actividades interactivas en un contexto escolar real (SIMCE de Matemática e inasistencia semestral)** (puntajes SIMCE de referencia μ = 260 pts y σ = 48 pts, establecimiento con descenso real μ = 224 pts, y días de inasistencia semestral de los mismos 100 estudiantes con fuerte asimetría a la derecha), integrando el análisis de **condiciones de validez del modelo normal** (aleatoriedad, independencia y normalidad de x̄ según asimetría y tamaño de muestra `n`):
  1. **Modelo normal:** histograma de densidad vs. frecuencia, ancho 24 vs. 48 pts (y 2 vs. 4 días), curva normal e intervalo libre «Entre a y b».
  2. **Promedio muestral:** muestreo del grupo + simulador de dos paneles alineados (población + distribución muestral de x̄ con indicador de asimetría y control deslizante `n = 1..50`).
  3. **Intervalos de confianza:** diagnóstico V/F Inicio vs. Final (Hoekstra et al.), 3 intervalos del grupo + «El baile de los intervalos» con historial de cobertura y simetría de fallas (SIMCE normal vs. inasistencia asimétrica y efecto de `n`).
  4. **Pruebas de hipótesis y errores:** establecimiento secreto equilibrado por grupo (Ronda 1 `n=16` y Ronda 2 `n=9`), laboratorio visual `α`/`β`/potencia y simulador de 2000 pruebas normales para ver cómo la asimetría con `n` pequeño distorsiona `α = 5 %` y cómo `n = 40` lo recupera.
  5. **Condiciones y cierre:** diagnóstico interactivo de 6 casos escolares («Sí se cumplen» vs. «No se cumplen»), tabla resumen de las 3 condiciones, principios didácticos y ticket de salida individual.
- **Captions dinámicos al pie de cada artefacto/gráfico** y **cápsulas consultables** dentro de cada tema (idea central, investigación didáctica y errores frecuentes con pregunta docente); las **cápsulas de cierre** permanecen bloqueadas y se desbloquean y abren automáticamente solo cuando el grupo publica sus respuestas en el muro.
- **Muro y discusión en vivo (`#muro`)** con cuatro vistas:
  1. **Por pregunta (y comentarios):** cada respuesta de grupo tiene un hilo de comentarios en vivo para discutir y contra-argumentar entre grupos.
  2. **Pizarra del curso (gráficos en vivo):** reúne en tiempo real las nubes de promedios (Actividad 2), los intervalos del 95 % con botón docente **Revelar línea μ = 260 pts** y tabla del diagnóstico V/F inicio vs. final (Actividad 3), y la **tabla 2×2 colectiva de Errores Tipo I y II** con botón docente **Revelar establecimientos secretos del curso** (Actividad 4).
  3. **Por grupo:** recorrido completo de cada equipo.
  4. **Publicaciones y debate:** muro cronológico con hilos de comentarios.

## 3. Respaldo automático local en tu computador (opcional)
```bash
cd "/Users/eugeniochandia/Library/CloudStorage/Dropbox/2026/UCSC/Segundo Semestre/MDM/Clase 4/MDMA022_colaborativo/clase8"
node server.js
```
Escucha automáticamente la sala `CLASE8` en vivo y respalda en **`datos_clase8.json`** y **`respuestas_clase8.csv`** (respuestas, comentarios de discusión y tickets individuales). También puedes abrir la vista local en `http://localhost:3458/#muro` o exportar CSV/JSON desde el navegador en cualquier momento.
