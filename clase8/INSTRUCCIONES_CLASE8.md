# MDMA 022 · Clase 8 · Laboratorio en vivo (Inferencia sobre la media)

## 1. Enlace para los profesores (GitHub Pages)
Una vez subido a `main`, comparte este enlace al inicio de la sesión:

`https://echandia.github.io/mdma022-laboratorio/clase8/`

*(Si quieres abrir una sala distinta a `CLASE8`, agrega `?sala=OTROCODIGO` al final del enlace).*

## 2. Qué incluye la plataforma
- **Cinco actividades interactivas con los 3 mazos exactos de 100 tarjetas** del material impreso (`mazo ●` μ=200, `mazo ■` μ=197 y `mazo ▲` tiempos de espera), integrando el análisis de **condiciones de validez** (aleatoriedad, independencia, normalidad de x̄, `z` vs. `t` de Student):
  1. **Modelo normal:** histograma de densidad vs. frecuencia, ancho 2 vs. 4, curva normal e intervalo libre «Entre a y b».
  2. **Promedio muestral:** bolsa virtual del grupo + simulador con indicador de asimetría (TCL con `n = 2, 5, 16, 40`).
  3. **Intervalos de confianza:** diagnóstico V/F Inicio vs. Final (Hoekstra et al.), 3 intervalos del grupo + «El baile de los intervalos» con historial de cobertura real (`●` vs. `▲`, `z` con `σ`, `s` con `z`, `s` con `t`).
  4. **Pruebas de hipótesis y errores:** bolsa secreta equilibrada por grupo (Ronda 1 `n=16` y Ronda 2 `n=9`), laboratorio visual `α`/`β`/potencia y simulador de 2000 pruebas para verificar cuándo el `α = 5 %` declarado deja de ser real.
  5. **Condiciones y cierre:** diagnóstico interactivo de 6 casos escolares, tabla resumen de las 4 condiciones, principios didácticos y ticket de salida individual.
- **Captions dinámicos al pie de cada artefacto/gráfico** y **cápsulas consultables** dentro de cada tema (idea central, investigación didáctica, errores frecuentes con pregunta docente, guía de gestión en aula y cierre).
- **Muro y discusión en vivo (`#muro`)** con cuatro vistas:
  1. **Por pregunta (y comentarios):** cada respuesta de grupo tiene un hilo de comentarios en vivo para discutir y contra-argumentar entre grupos.
  2. **Pizarra del curso (gráficos en vivo):** reúne en tiempo real las nubes de promedios (Actividad 2), los intervalos del 95 % con botón docente **Revelar μ = 200 g** y tabla del diagnóstico V/F inicio vs. final (Actividad 3), y la **tabla 2×2 colectiva de Errores Tipo I y II** con botón docente **Revelar máquinas secretas del curso** (Actividad 4).
  3. **Por grupo:** recorrido completo de cada equipo.
  4. **Publicaciones y debate:** muro cronológico con hilos de comentarios.

## 3. Respaldo automático local en tu computador (opcional)
```bash
cd "/Users/eugeniochandia/Library/CloudStorage/Dropbox/2026/UCSC/Segundo Semestre/MDM/Clase 4/MDMA022_colaborativo/clase8"
node server.js
```
Escucha automáticamente la sala `CLASE8` en vivo y respalda en **`datos_clase8.json`** y **`respuestas_clase8.csv`** (respuestas, comentarios de discusión y tickets individuales). También puedes abrir la vista local en `http://localhost:3458/#muro` o exportar CSV/JSON desde el navegador en cualquier momento.
