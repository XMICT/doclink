---
id: DL-009-01
tipo: fix
titulo: Los grupos pueden contener otros grupos en la navegación
estado: liberada
rama: fix/nav-structure-meta
pr: 8
commits:
  - 222cdea
version: v0.2.3
inicio: 2026-06-24
cierre: 2026-06-24
relaciones:
  - tipo: depende-de
    a: DL-004-01
---

Los grupos anidados generan su propia subcarpeta en modules/ con meta.json, en vez de tratarse como separadores planos.
