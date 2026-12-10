---
id: DL-010-01
tipo: fix
titulo: Los enlaces de referencia apuntan a páginas existentes
estado: descartada
rama: fix/nav-link-refs
pr: 9
commits:
  - d1717aa
inicio: 2026-06-24
cierre: 2026-06-25
nota: 'El PR #9 se integró en main el 2026-06-24 (merge a8c897f, v0.2.4), pero el 2026-06-25 se hizo un force push que devolvió main a 22feb78 (v0.2.3) y dejó el cambio fuera. Su resolución de enlaces con path-map.json no sobrevivió en esa forma: DL-012, DL-013 y DL-025 resolvieron después el problema de otra manera. d1717aa solo existe en la rama fix/nav-link-refs.'
---

Se soluciona que algunos enlaces de referencia entre páginas no encontraran su destino.
