---
id: DL-003-01
tipo: fix
titulo: Los endpoints de un módulo ya no aparecen mezclados con los de otros
estado: liberada
rama: fix/openapi
pr: 3
commits:
  - da54ea5
version: v0.0.4
inicio: 2026-06-20
cierre: 2026-06-21
nota: La rama fix/openapi-module-isolation (f8a02d6) contiene el mismo cambio y nunca se integró; se puede eliminar.
relaciones:
  - tipo: depende-de
    a: DL-002-01
---

Se crea una instancia OpenAPI independiente por módulo para que staticSource() genere solo las páginas del módulo correspondiente.
