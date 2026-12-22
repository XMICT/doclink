---
id: DL-031-01
tipo: refact
titulo: Quien revisa una tarea la encuentra sin pasar por una épica y la ve clasificada igual en el registro, GitHub y Linear
estado: en-curso
rama: DL-031-01
inicio: 2026-12-22
nota: Parte de los grupos de etiquetas type y module que DL-030-01 crea en Linear y de su destino de backlog; no se declara como relación porque esa tarea aún no está integrada en release.
---

El registro pasa de épica → objetivo → tarea a objetivo → tarea, y `task.md` gana el campo `modules` junto a `tipo`. En GitHub los PR llevan una etiqueta `kind/*` y las etiquetas `module/*`, que se crean en el repositorio. Linear y `task.md` usan los mismos valores sin prefijo: tipo `feature`, `bug`, `improvement` y `refactor`; módulos `navigation`, `openapi`, `playground`, `pipeline`, `ai-chat` y `workflow`.
