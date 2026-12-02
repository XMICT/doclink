---
id: DL-017-01
tipo: fix
titulo: Las referencias locales dentro de archivos OpenAPI externos se resuelven
estado: liberada
rama: fix/openapi-expansion-refs
pr: 15
commits:
  - 2e63ba9
version: v0.3.0
inicio: 2026-09-17
cierre: 2026-11-03
---

Los $ref locales se re-etiquetan con la ruta del archivo externo y se neutralizan los campos VIRTUAL antes de generar el schema Sequelize.
