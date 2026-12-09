---
id: DL-018-01
tipo: feat
titulo: El pipeline reporta por separado los warnings de Sequelize
estado: liberada
rama: feat/warning-reports
pr: 16
commits:
  - bf25717
version: v0.3.0
inicio: 2026-09-28
cierre: 2026-11-03
nota: 'PR apilado: incluye el commit de DL-017.'
relaciones:
  - tipo: depende-de
    a: DL-017-01
    nota: 'PR #16 se construyó sobre la rama de #15.'
---

Los warnings de la introspección Sequelize se separan de los errores y se muestran en el reporte de sincronización.
