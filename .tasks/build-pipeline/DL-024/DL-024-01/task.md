---
id: DL-024-01
tipo: refact
titulo: La documentación se construye en segundos aunque cambien los modelos del backend
estado: liberada
rama: DL-024
pr: 21
commits:
  - 1671c8c
version: v0.3.0
inicio: 2026-11-03
cierre: 2026-11-10
relaciones:
  - tipo: relacionada
    a: DL-014-01
    nota: DL-014 serializó la expansión por el consumo de RAM de los subprocesos que este cambio elimina.
---

La introspección de modelos Sequelize y payloads Joi/AJV pasa de un subproceso Node por modelo o payload (cada uno recargando los 336 modelos) a un único worker persistente que carga los modelos una sola vez.
