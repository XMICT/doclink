---
name: convenciones/arquitectura
description: Arquitectura de doclink para código nuevo: estructura `src/app` + `src/modules` + `src/shared`, significado de cada carpeta de tipo, dirección de las dependencias, tabla «dónde va el código nuevo», reglas de importación y relación con el pipeline de `scripts/`. Leer antes de diseñar o ubicar código nuevo o de crear un archivo o carpeta.
---

# Arquitectura

doclink es un renderizador puro: Next.js (App Router) + Fumadocs + `fumadocs-openapi`, en TypeScript y React. No tiene contenido propio: el MDX, el YAML y la navegación viven en el repositorio hermano (`../<BACKEND_REPO>`). Dos partes con límites claros:

| Parte | Qué es | Dónde está |
|---|---|---|
| Pipeline de setup | Scripts Node (ESM) que corren **antes** de compilar: resuelven la navegación, crean symlinks en `.generated/modules/` y expanden los specs OpenAPI | `scripts/` (documentación en `scripts/CLAUDE.md`) |
| Aplicación | Rutas, módulos y piezas compartidas que renderizan lo que el pipeline dejó en `.generated/` | `src/` |

`scripts/`, `next.config.mjs`, `source.config.ts` y `postcss.config.mjs` se quedan en la raíz: corren fuera de la aplicación o son configuración. `next.config.mjs` fija `config.resolve.symlinks = true` y `outputFileTracingRoot` al directorio padre; sin eso webpack no resuelve los symlinks hacia el backend hermano.

---

## Estructura de `src/`

El código sigue la estrategia «archivos fuera de `app`»: `src/app/` solo define rutas y la lógica se agrupa por funcionalidad en `src/modules/`. Dentro de cada módulo (y de `shared/`) los archivos se separan por tipo.

```
src/
├── app/            rutas (páginas, route handlers, layouts); sin lógica propia
├── proxy.ts        middleware de Next; delega en modules/docs/services/llms.ts
├── modules/
│   ├── docs/       render de la documentación (components, services, config, plugins)
│   ├── openapi/    referencia de APIs y playground (components, services)
│   └── ai-chat/    asistente de IA (components, context, hooks, types)
└── shared/         código que necesitan dos o más módulos (components, config, utils)
```

### Qué es cada carpeta de tipo

| Carpeta | Qué contiene | Qué no contiene |
|---|---|---|
| `components/` | UI de React | Acceso a datos ni lógica de servidor |
| `services/` | Lógica y acceso a datos del servidor | UI |
| `config/` | Opciones y constantes | Lógica |
| `plugins/` | Extensiones del build (remark/rehype) | UI |
| `context/` y `hooks/` | Estado y lógica de UI del cliente | Acceso a datos del servidor |
| `types/` | Tipos compartidos | Valores en tiempo de ejecución |

### Dirección de las dependencias

Una capa conoce a la de abajo, nunca a la de arriba, y no hay ciclos:

- `app` importa de cualquier módulo.
- `modules/docs` importa de `modules/openapi` y de `shared`.
- `modules/openapi` no importa de otros módulos.
- `modules/ai-chat` solo importa de `shared` (la ruta `api/chat` usa el `source` de `docs`).
- `shared/` no importa de ningún módulo.

La vista no habla directamente con la fuente de datos: un componente de cliente pide a un hook o contexto, y los datos del servidor se leen en `services/`.

```tsx
// ✓ El componente consume el contexto; no conoce cómo se obtienen los datos
const { messages, send } = useAISearch();

// ✗ El componente arma la llamada de red por su cuenta
useEffect(() => { fetch('/api/chat', { ... }) }, []);
```

---

## Dónde va el código nuevo

Esta estructura es la vigente: las actividades futuras la respetan en lugar de crear carpetas nuevas.

| Si agregas… | Va en… |
|---|---|
| Una URL nueva (página, endpoint, layout) | `src/app/<url>/` (`page.tsx`, `route.ts`, `layout.tsx`), con el archivo delgado: solo importa de un módulo |
| UI de React de la documentación (MDX, Mermaid, tarjetas) | `src/modules/docs/components/` |
| Lógica de servidor de la documentación (loader, Markdown para IA, URLs) | `src/modules/docs/services/` |
| Opciones y constantes de la documentación (navbar) | `src/modules/docs/config/` |
| Un plugin remark/rehype del build | `src/modules/docs/plugins/` |
| Algo de la referencia de APIs (páginas, specs, playground) | `src/modules/openapi/components/` o `services/` |
| Algo del asistente de IA | `src/modules/ai-chat/` (`components/`, `context/`, `hooks/`, `types/`) |
| Código que necesitan dos o más módulos | `src/shared/` (`components/`, `config/`, `utils/`) |
| Una funcionalidad nueva | Un módulo nuevo `src/modules/<nombre>/`, con solo las carpetas de tipo que use |
| Un paso nuevo del pipeline de build, un marcador OpenAPI o un tipo de nodo de navegación | `scripts/` (ver «Cómo extender» en `scripts/CLAUDE.md`) |

## Reglas

1. `src/app/` solo contiene rutas. La lógica va en el módulo correspondiente. Deuda conocida: `src/app/api/chat/route.ts` todavía contiene el servidor de búsqueda (flexsearch); al modificarlo, muévelo a `src/modules/ai-chat/services/` y deja la ruta delgada.
2. No se vuelven a crear `src/lib/` ni `src/components/`: lo compartido va en `src/shared/`.
3. La carpeta de tipo se crea solo si hay un archivo de ese tipo, y cada archivo va en el tipo que describe su responsabilidad.
4. Las dependencias entre módulos van en un solo sentido, sin ciclos, y `shared/` no importa de ningún módulo.
5. Se importa con el alias `@/…` (apunta a `src/`); `./` solo entre archivos de la misma carpeta. **No se usan `index.ts` que reexporten**: se importa el archivo concreto, para no arrastrar componentes de cliente al servidor.
6. Los nombres de archivo usan notación de punto, `<nombre-en-kebab>.<tipo>.<ext>`, y dicen qué contienen (`ai-search.context.tsx`, `hotkey.hook.ts`). Detalle y sufijos por carpeta en [`archivos`](../codigo/archivos/SKILL.md).
7. Los tests van junto al archivo que prueban (`*.test.mjs`, `*.test.js`). Ver [`tests`](../tests/SKILL.md).

---

## Principios de organización

- **Un archivo, una responsabilidad.** Si un archivo hace dos cosas distintas, se parte en dos; el nombre refleja exactamente lo que contiene (`remark-validate-links.ts`, `use-hotkey.ts`, `og.ts`).
- **Estructura consistente.** Cada tipo de archivo tiene su lugar y su forma: quien abre un archivo ya sabe dónde buscar cada cosa.
- **Código compartido en una clase base o función común solo con uso real.** Cuando varias piezas comparten el mismo comportamiento, se extrae a un solo lugar y las demás lo importan; no se anticipa una abstracción que nadie usa (ver [`Refactorización`](../codigo/SKILL.md#refactorización)).
- **Reutilizar antes de crear.** Antes de un archivo nuevo, busca si algo existente (un servicio, un hook, un helper de `shared/`) resuelve el problema, total o parcialmente.
- **Servidor y cliente separados.** Un archivo de `services/` no importa componentes de cliente; un componente de cliente declara `'use client'` y no importa lógica de servidor.

Lo que se escribe dentro de cada archivo (nombres, estilo, errores) está en [`codigo`](../codigo/SKILL.md).
