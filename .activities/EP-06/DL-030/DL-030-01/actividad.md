---
id: DL-030-01
tipo: refact
titulo: El equipo registra sus actividades en carpetas por épica, objetivo y actividad, sin conflictos en un grafo global
estado: en-curso
rama: DL-030-01
inicio: 2026-12-01
relaciones:
  - tipo: depende-de
    a: DL-029-01
    nota: Las skills y agentes que se actualizan existen solo en DL-029.
---

El registro de actividades pasa a la estructura del repositorio de actividades (épica → objetivo → actividad), con un nodo por carpeta en vez de un grafo global. El script arma y valida el grafo a partir de las carpetas, y las herramientas que no son registro pasan a la skill activity.
