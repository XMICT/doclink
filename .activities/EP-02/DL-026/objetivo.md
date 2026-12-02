---
id: DL-026
titulo: El build ya no falla con specs OpenAPI que solo usan referencias a schemas.yaml
---

detectExtensions no contaba los $ref externos como marcadores, así que un spec que solo los usaba (af_categoria_config_contable) se cargaba sin expandir y fumadocs-openapi buscaba schemas.yaml en la raíz de doclink.
