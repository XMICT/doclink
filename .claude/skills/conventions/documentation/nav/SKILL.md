---
name: convenciones/documentacion/nav
description: Formato del `nav.json` de un módulo (manual o automático) y de su registro en `docs/index.json`.
---

Los lee `scripts/nav/resolve.js`, que valida cada nodo y aborta el setup si algo no existe. Tipos de nodo admitidos: `group` (`title`, `icon?`, `content` como array), `page` (`title`, `icon?`, `content` como string) y `api` (`title`, `icon?`). Cualquier otro `type` aborta con «Tipo de nodo desconocido».

**Todas las rutas** (`content` de una `page`, `ref` de un `api`, los fragmentos) son **relativas al archivo `.json` que las contiene**. Un `content` de una `page` fuera de un `api` es el archivo `.mdx` (debe existir); dentro de un `api` manual es un `operationId`.

## `nav.json`

**Manual** — por defecto en módulos con más de ~8 endpoints o con áreas funcionales distintas. Dentro del nodo `api`,
cada `page` lleva en `content` el `operationId`; el endpoint que no aparezca queda oculto en el menú.

```json
{
  "type": "group",
  "title": "[Nombre visible del módulo]",
  "icon": "[NombreLucidePascalCase]",
  "content": [
    { "type": "page", "title": "Introducción", "content": "introduccion.mdx" },
    { "type": "page", "title": "Flujo",        "content": "flujo.mdx" },
    { "type": "page", "title": "Permisos",     "content": "permisos.mdx" },
    {
      "type": "group", "title": "Configuración", "icon": "Settings2",
      "content": [ { "type": "page", "title": "[Tema]", "content": "configuracion-tema.mdx" } ]
    },
    {
      "type": "api", "title": "API", "ref": "api/openapi.yaml",
      "content": [
        {
          "type": "group", "title": "[Nombre del módulo]",
          "content": [
            { "type": "page", "title": "Listar", "content": "listarRegistros" },
            { "type": "page", "title": "Crear",  "content": "crearRegistro" }
          ]
        }
      ]
    }
  ]
}
```

**Automático** — módulos pequeños y planos, donde el orden del `openapi.yaml` ya es una buena navegación:

```json
{ "type": "api", "title": "API", "content": "api/openapi.yaml" }
```

**Reglas:**

- Un `api` es **manual** cuando lleva `ref` (ruta al `openapi.yaml`) y `content` como array de nodos; es **automático** cuando su `content` es un string con la ruta al `openapi.yaml`. Un `api` manual sin `ref` o sin `content` array aborta el setup.
- Los grupos de la API corresponden 1:1 con los `tags` del `openapi.yaml` (convención de redacción; el pipeline no lo exige).
- El grupo «Configuración» solo existe si hay páginas de configuración.
- Una página de entidad secundaria va antes del nodo `api`.
- No hay entrada de «Guía práctica» en módulos nuevos: el tutorial vive en `flujo.mdx`.
- Un `nav.json` puede ser un grupo o una lista de nodos, con grupos anidados (`evaluaciones/docs/nav.json`): se sigue
  la forma que ya tiene el módulo.

---

## Registro en `docs/index.json`

Solo cuando el módulo no estaba registrado. `docs/index.json` declara `nav.sections` (o lo trae dentro de una clave `nav`); cada sección lleva `title`, `icon?` y `content`, y un string dentro de `content` es la ruta a un fragmento `.json` (un nodo o un array de nodos; la inclusión es recursiva y un ciclo aborta). Agrega `"../<modulo>/docs/nav.json"` al `content` de la sección del mismo dominio, la que ya agrupa a los módulos relacionados. La ruta es siempre relativa a `docs/`.

```json
{
  "title": "Compras y Gastos",
  "content": [
    "../requisicion/docs/nav.json",
    "../<modulo>/docs/nav.json"
  ]
}
```

Si ninguna sección encaja, se crea una con el nombre del dominio (`{ "title": "...", "content": ["../<modulo>/docs/nav.json"] }`)
y se dice en el reporte.
