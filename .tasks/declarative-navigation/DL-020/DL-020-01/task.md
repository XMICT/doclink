---
id: DL-020-01
tipo: fix
titulo: Los títulos de nav.json prevalecen en la barra lateral
estado: liberada
rama: fix/navbar-refs
pr: 17
commits:
  - d70eada
version: v0.3.0
inicio: 2026-09-30
cierre: 2026-11-10
relaciones:
  - tipo: depende-de
    a: DL-004-01
---

El sidebar usa el título definido en nav.json en lugar del título del archivo, y se conservan las rutas relativas de páginas en distintas carpetas (recorrido de evaluaciones).
