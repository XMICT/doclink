---
id: DL-030-01
tipo: refact
titulo: El equipo lleva cada idea de doclink hasta una versión publicada con un flujo de punta a punta
estado: en-curso
rama: DL-030-01
inicio: 2026-12-14
relaciones:
  - tipo: depende-de
    a: DL-029-01
    nota: Extiende las skills task y processes y los agentes que creó DL-029-01.
  - tipo: depende-de
    a: DL-029-02
    nota: Parte del registro por carpetas y del hook registry.js que dejó DL-029-02.
---

Se define un marco híbrido de punta a punta para doclink: captura, definición y priorización en un backlog externo intercambiable; la tarea con la skill task; y revisión, integración a release y publicación de versión con procesos propios. El registro `.tasks/` queda solo como trazabilidad de commit a tarea y su contexto. Esta primera entrega es el análisis (01-analysis.md) y el alcance (02-scope.md); la implementación espera la aprobación de Carlos.
