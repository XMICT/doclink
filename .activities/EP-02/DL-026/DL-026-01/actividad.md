---
id: DL-026-01
tipo: fix
titulo: El build ya no falla con specs OpenAPI que solo usan referencias a schemas.yaml
estado: liberada
rama: DL-026
pr: 22
commits:
  - ca40566
version: v0.3.0
inicio: 2026-11-03
cierre: 2026-11-10
---

detectExtensions no contaba los $ref externos como marcadores, así que un spec que solo los usaba (af_categoria_config_contable) se cargaba sin expandir y fumadocs-openapi buscaba schemas.yaml en la raíz de doclink.
