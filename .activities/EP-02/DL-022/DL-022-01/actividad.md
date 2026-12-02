---
id: DL-022-01
tipo: fix
titulo: Los marcadores custom se expanden en todas las secciones de components
estado: liberada
rama: DL-022
pr: 24
commits:
  - b079f75
version: v0.3.0
inicio: 2026-10-26
cierre: 2026-11-10
relaciones:
  - tipo: relacionada
    a: DL-017-01
---

expandSpec recorría solo components.schemas; ahora recorre todo components (parameters, requestBodies, responses…). Se versiona la huella de la caché para invalidar las expansiones anteriores.
