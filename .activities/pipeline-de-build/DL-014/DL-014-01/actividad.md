---
id: DL-014-01
tipo: fix
titulo: La sincronización OpenAPI ya no agota la memoria en laptops
estado: liberada
rama: fix/procesamiento-openapi
pr: 13
commits:
  - 7b70e59
version: v0.3.0
inicio: 2026-07-15
cierre: 2026-07-15
relaciones:
  - tipo: corrige
    a: DL-007-01
    nota: La expansión paralela de DL-007 saturaba la memoria.
---

Los specs se expanden uno a uno en lugar de en paralelo, porque cada expansión lanza subprocesos de introspección Sequelize que saturaban equipos de 16 GB.
