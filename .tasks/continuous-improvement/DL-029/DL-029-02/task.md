---
id: DL-029-02
tipo: refact
titulo: El equipo registra sus tareas en carpetas por épica, objetivo y tarea, sin conflictos en un grafo global
estado: en-revision
rama: DL-029-02
pr: 28
commits:
  - 51a3b3a
  - 99c5d4a
  - 49e22e4
  - f34fed7
  - a651c29
  - bdfcbc5
  - e503b7a
  - d56ceea
inicio: 2026-12-01
relaciones:
  - tipo: depende-de
    a: DL-029-01
    nota: Las skills y agentes que se actualizan existen solo en DL-029.
---

El registro de tareas pasa a la estructura del repositorio de tareas (épica → objetivo → tarea), con un nodo por carpeta en vez de un grafo global. El script arma y valida el grafo a partir de las carpetas, y la validación pasa a un hook de Claude que bloquea cuando el registro queda con errores, con el comando de consulta en .tasks/index.js.
