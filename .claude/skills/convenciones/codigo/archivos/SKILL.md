---
name: convenciones/codigo/archivos
description: Nombres de archivos y carpetas de doclink con notación de punto `nombre-en-kebab.tipo.ext` (`card-with-icon.component.tsx`), un archivo por responsabilidad, sin index.ts que reexporte, tests junto al código. Los nombres de variables, funciones y clases están en la sección Nomenclatura de convenciones/codigo. Obligatoria.
---

# Nombres de archivos

Los archivos de `src/modules/` y `src/shared/` usan **notación de punto**: `<nombre-en-kebab>.<tipo>.<ext>`. El nombre (kebab-case) dice qué contiene y el **tipo** repite la carpeta en singular, así el archivo se reconoce fuera de su carpeta (en una pestaña del editor, en un import, en un stack trace). Cada archivo tiene una única responsabilidad: si hace dos cosas distintas, se parte en dos. Sin `index.ts` que reexporte: se importa el archivo concreto (ver [arquitectura](../../arquitectura/SKILL.md)).

| Carpeta de tipo | Sufijo | Ejemplo |
|---|---|---|
| `components/` | `.component.tsx` | `card-with-icon.component.tsx`, `message-list.component.tsx` |
| `hooks/` | `.hook.ts` | `hotkey.hook.ts` |
| `context/` | `.context.tsx` | `ai-search.context.tsx` |
| `services/` | `.service.ts` | `llms.service.ts`, `source.service.ts`, `virtual-pages.service.ts` |
| `config/` | `.config.ts` | `layout-options.config.ts`, `app.config.ts` |
| `plugins/` | `.plugin.ts` | `remark-validate-links.plugin.ts` |
| `types/` | `.type.ts` | `chat.type.ts` |
| `utils/` | `.util.ts` | `cn.util.ts` |

Otros elementos:

| Elemento | Formato | Ejemplo |
|---|---|---|
| Módulo y carpetas | kebab-case; las carpetas de tipo van en plural fijo | `ai-chat/`, `services/` |
| Prueba | el nombre del archivo que prueba más `.test` antes de la extensión (`.mjs` o `.js` si corre con `node --test`), junto a él | `remark-validate-links.plugin.test.mjs` |
| Ruta de Next | los nombres que fija Next, sin sufijo: `page.tsx`, `route.ts`, `layout.tsx`, `not-found.tsx`, `proxy.ts` | `src/app/api/chat/route.ts` |
| Script del pipeline | `scripts/<fase>/<nombre>.js` (ESM) o `.cjs` si corre dentro del backend; sin sufijo, la carpeta de fase hace de tipo | `scripts/openapi/expander.js`, `backend-worker.cjs` |
| Configuración de la raíz | el nombre que exige la herramienta | `next.config.mjs`, `source.config.ts` |

```
card-with-icon.component.tsx   ← un componente
hotkey.hook.ts                 ← un hook
llms.service.ts                ← un servicio
llms.service.test.ts           ← la prueba de llms.service.ts
```

**Código existente:** los archivos que ya están en el repo con el nombre anterior (`card-with-icon.tsx`, `use-hotkey.ts`, `llms.ts`…) no se renombran de paso. Se renombran solo en una actividad que lo pida, con `git mv` y actualizando todos los imports en el mismo commit; el código nuevo ya usa esta notación.
