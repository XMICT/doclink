---
id: DL-024
titulo: La documentación se construye en segundos aunque cambien los modelos del backend
---

La introspección de modelos Sequelize y payloads Joi/AJV pasa de un subproceso Node por modelo o payload (cada uno recargando los 336 modelos) a un único worker persistente que carga los modelos una sola vez.
