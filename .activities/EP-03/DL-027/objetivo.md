---
id: DL-027
titulo: Las dependencias del proyecto están al día y solo se instala lo que se usa
---

Se actualizan todas las dependencias (incluidas AI SDK 7, fumadocs-openapi 12, mermaid 12 y TypeScript 7), se declaran las que el código importaba sin listar (js-yaml, vfile, @types/mdast), se quita postcss y el registro de actividades pasa a la carpeta local .activities/, y modules/ y .openapi-cache/ se unen en la carpeta generada .generated/.
