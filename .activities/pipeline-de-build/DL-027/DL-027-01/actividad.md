---
id: DL-027-01
tipo: chore
titulo: Las dependencias del proyecto están al día y solo se instala lo que se usa
estado: en-release
rama: DL-027
pr: 26
commits:
  - cfc1c64
  - c17fad7
  - 37fda05
inicio: 2026-11-28
cierre: 2026-11-29
nota: fumadocs-core/server se alias en next.config.mjs porque el MDX compilado lo importa desde ../revisiones. El build completo falla en el prerender por {fecha} en tarjeta_almacen/docs/flujo.mdx del backend, igual que antes de actualizar. DL-027 funciona como rama de mantenimiento y refinamiento del proyecto.
---

Se actualizan todas las dependencias (incluidas AI SDK 7, fumadocs-openapi 12, mermaid 12 y TypeScript 7), se declaran las que el código importaba sin listar (js-yaml, vfile, @types/mdast), se quita postcss y el registro de actividades pasa a la carpeta local .activities/, y modules/ y .openapi-cache/ se unen en la carpeta generada .generated/.
