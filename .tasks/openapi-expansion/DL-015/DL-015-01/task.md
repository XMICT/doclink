---
id: DL-015-01
tipo: fix
titulo: Los payloads Joi se reconocen con cualquier versión de Joi
estado: liberada
commits:
  - b422e12
version: v0.3.0
inicio: 2026-07-21
cierre: 2026-07-21
nota: Commit directo, sin rama ni PR.
---

Se detectan los schemas Joi por duck-typing, ya que payload.isJoi dejó de existir en Joi 17+.
