# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Genera symlinks y arranca el servidor en http://localhost:3000
npm run build        # Genera symlinks y construye para producción
npm run start        # Inicia el servidor de producción en el puerto 4000
npm run setup        # Solo regenera los symlinks y meta.json (sin servidor)
npm run types:check  # Verifica tipos TypeScript (fumadocs-mdx + next typegen + tsc)
npm run actividades  # Valida el registro de .activities/ y muestra el resumen (--todas, --github, --json)
```

No hay un script `npm test`: las pruebas son archivos `*.test.*` junto al código que prueban y se corren con `node --test <archivo>` (hoy: `src/modules/docs/plugins/`, `scripts/nav/` y `scripts/openapi/`).

## Flujo de trabajo (`.claude/`)

- **Skill `convenciones`** ([`.claude/skills/convenciones/`](.claude/skills/convenciones/SKILL.md)): índice que dirige a `arquitectura` (dónde va cada archivo), `codigo` (principios, nomenclatura, estilo, errores, asincronía), `tests` (`node --test`, `types:check`, `build`), `git` (ramas, versiones y formato de commits) y `documentacion` (contrato de los formatos que doclink renderiza). Se usa antes de escribir código, proponer una rama, generar un commit o editar ese contrato.
- **Skill `activity`** ([`.claude/skills/activity/`](.claude/skills/activity/SKILL.md)): lleva una actividad `DL-xxx-xx` por fases: `analisis` y `alcance` (opcionales), `implementacion` y `casos-uso`.
- **Skill `procesos`** ([`.claude/skills/procesos/`](.claude/skills/procesos/SKILL.md)): rutinas con efectos fuera del código; hoy `subir-pr` (título, base, etiquetas, push y `gh pr create`).
- **Agente `desarrollador`** ([`.claude/agents/desarrollador.md`](.claude/agents/desarrollador.md)): escribe el código de producción de un incremento.
- **Agente `tester`** ([`.claude/agents/tester.md`](.claude/agents/tester.md)): escribe y corre las pruebas, y emite un veredicto de aceptación.
- **Agente `documentador`** ([`.claude/agents/documentador.md`](.claude/agents/documentador.md)): actualiza `CLAUDE.md`, `scripts/CLAUDE.md` y el contrato de formatos.
- **Agente `ejecutor-casos-prueba`** ([`.claude/agents/ejecutor-casos-prueba.md`](.claude/agents/ejecutor-casos-prueba.md)): ejecuta los casos de uso contra un doclink levantado.
- **Agente `explorador-sistema`** ([`.claude/agents/explorador-sistema.md`](.claude/agents/explorador-sistema.md)): explora el código en solo lectura y devuelve evidencia `ruta:línea`.

## Registro de actividades (`.activities/`)

Carpeta **versionada**: cada actividad vive en su rama y toca solo su propia carpeta, por eso dos ramas no chocan al registrar su trabajo. Si no existe en tu copia, omite esta sección.

Todo trabajo en este repo (fix, feat, refact…) queda registrado con la estructura **épica → objetivo → actividad**: una carpeta por nivel (`mejora-continua/DL-029/DL-029-02/`): la épica con un nombre en kebab-case y el objetivo y la actividad solo con su folio, y un nodo `.md` en cada una (`epica.md`, `objetivo.md`, `actividad.md`). El formato, las validaciones y cómo editar el registro están en [`definicion/SKILL.md`](.claude/skills/activity/definicion/SKILL.md); el comando `npm run actividades` es `.activities/index.js` y un hook (`.claude/hooks/registro.js`) valida el registro tras cada edición de Claude y la bloquea si deja errores.

La skill `activity` ([`.claude/skills/activity/`](.claude/skills/activity/SKILL.md)) aplica estos pasos en cada fase de la actividad.

**Al empezar una actividad:**
1. Busca si ya existe una actividad para ese trabajo. Si no, ubica su objetivo `DL-xxx` o crea uno con el siguiente folio libre de todo el registro (nunca reutilices un folio), y dentro de él crea la actividad `DL-xxx-xx` con su `actividad.md`: `titulo` (escenario desde la perspectiva del usuario, como en [`convenciones/git/commits`](.claude/skills/convenciones/git/commits/SKILL.md)), una o dos oraciones de descripción, `tipo`, `estado: en-curso` e `inicio`.
2. El objetivo va dentro de la épica que corresponda (la carpeta con su nombre, ej. `mejoras-proyecto`). Si ninguna encaja, propón una nueva al usuario antes de crearla.
3. Declara en `relaciones` (`depende-de`, `corrige`, `reemplaza` o `relacionada`) solo las que sean reales y verificables. No inventes relaciones.
4. La rama se llama solo con el folio de la actividad (`DL-023-01`), sin prefijo de tipo ni slug, y parte de `origin/release`. El mismo folio va en el título del commit (`DL-023-01 Escenario…`).

**Al avanzar:** mantén actualizados `rama`, `pr`, `commits` (hashes tal como quedan en `dev`), `estado`, `cierre` y `version` en `actividad.md`. Los análisis y notas largas son documentos numerados por orden de creación dentro de la carpeta de la actividad (`01-analisis.md`, `02-alcance.md`…).

**Siempre:** ejecuta `npm run actividades` después de editar el registro. No des por terminada la edición mientras reporte errores. Al usuario menciónale los avisos; no los corrijas sin preguntar.

## Architecture

**doclink es un renderizador puro**: no tiene contenido propio. Todo el MDX, YAML y configuración de navegación vive en un repositorio hermano (`../backend` por defecto, configurable via `BACKEND_REPO`). doclink solo lee, enlaza y presenta ese contenido.

### Flujo de arranque

1. `scripts/index.js` resuelve el árbol de navegación desde `../[BACKEND_REPO]/docs/index.json`, crea symlinks en `.generated/modules/` y expande los specs OpenAPI. Ver [`scripts/CLAUDE.md`](scripts/CLAUDE.md) para la documentación completa del pipeline.
2. `.generated/` (`modules/` y `openapi/`) está en `.gitignore` y se regenera en cada `dev`/`build`.
3. `source.config.ts` define la colección Fumadocs MDX apuntando a `.generated/modules/`.
4. `src/modules/docs/services/source.ts` es el hub central: inicializa el `loader` de Fumadocs combinando las páginas MDX con páginas virtuales OpenAPI, y exporta el `source`; `getPageImage` vive en `src/modules/docs/services/og.ts` y `getPageMarkdownUrl` y `getLLMText` en `src/modules/docs/services/llms.ts`.
5. `src/modules/openapi/services/openapi.ts` lee `.generated/openapi/nav.json` (generado por el pipeline) y crea instancias OpenAPI por módulo usando `fumadocs-openapi`.

### Symlinks y webpack

`next.config.mjs` establece `config.resolve.symlinks = true` y `outputFileTracingRoot` al directorio padre del repo. Esto es imprescindible para que webpack resuelva los symlinks de `.generated/modules/` hacia el backend hermano.

### Pipeline de build (`scripts/`)

Ver [`scripts/CLAUDE.md`](scripts/CLAUDE.md) para la documentación completa: árbol de navegación, creación de symlinks, expansión OpenAPI con caché incremental y marcadores custom (`type: model`, `parameters` con modelo Sequelize y `requestBody` con payload Joi/AJV).

### Estructura del código (`src/`)

El código sigue la estrategia «archivos fuera de `app`» de Next.js: `src/app/` solo define rutas (cada archivo importa de un módulo) y la lógica se agrupa por funcionalidad en `src/modules/`. Dentro de cada módulo (y de `shared/`) los archivos se separan por tipo, como pide [`convenciones/arquitectura`](.claude/skills/convenciones/arquitectura/SKILL.md).

```
src/
├── app/                          rutas (páginas, route handlers, layouts); sin lógica propia salvo api/chat
├── proxy.ts                      middleware de Next; delega en modules/docs/services/llms.ts
├── modules/
│   ├── docs/                     render de la documentación
│   │   ├── components/           mdx-components, mermaid, card-with-icon
│   │   ├── services/             source (loader de Fumadocs), llms (Markdown para IA y su negociación), og (imagen de vista previa)
│   │   ├── config/               layout-options (navbar: baseOptions)
│   │   └── plugins/              remark-validate-links (+ test)
│   ├── openapi/                  referencia de APIs y playground
│   │   ├── components/           openapi-page (página de operación, cliente)
│   │   └── services/             openapi (instancias createOpenAPI y nodos de nav.json), virtual-pages
│   └── ai-chat/                  asistente de IA
│       ├── components/           panel, input, message-list, trigger, markdown
│       ├── context/              ai-search-context (proveedor y hooks de contexto)
│       ├── hooks/                use-hotkey
│       └── types/                chat (ChatUIMessage, SearchTool)
└── shared/
    ├── components/               button
    ├── config/                   app (constantes: appName, rutas, gitConfig)
    └── utils/                    cn
```

Significado de cada carpeta de tipo: `components/` es UI de React; `services/` es lógica y acceso a datos del servidor (sin UI); `config/` son opciones y constantes; `plugins/` son extensiones del build (remark); `context/` y `hooks/` son estado y lógica de UI del cliente; `types/` son tipos compartidos.

Dirección de las dependencias, sin ciclos: `app` importa de cualquier módulo; `modules/docs` importa de `modules/openapi` y de `shared`; `modules/openapi` no importa de otros módulos; `modules/ai-chat` solo importa de `shared` (la ruta `api/chat` usa el `source` de `docs`). Se importa siempre con el alias `@/…` (apunta a `src/`), salvo entre archivos de la misma carpeta, donde se usa `./`.

`scripts/` (pipeline de setup), `next.config.mjs`, `source.config.ts` y `postcss.config.mjs` se quedan en la raíz: corren fuera de la aplicación o son configuración.

### Dónde va el código nuevo

Esta estructura es la arquitectura vigente del proyecto: las actividades futuras la respetan en lugar de crear carpetas nuevas. La regla general está en [`convenciones/arquitectura`](.claude/skills/convenciones/arquitectura/SKILL.md).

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

Reglas:

1. `src/app/` solo contiene rutas. La lógica va en el módulo correspondiente. Deuda conocida: `src/app/api/chat/route.ts` todavía contiene el servidor de búsqueda (flexsearch); al modificarlo, muévelo a `src/modules/ai-chat/services/` y deja la ruta delgada.
2. No se vuelven a crear `src/lib/` ni `src/components/`: lo compartido va en `src/shared/`.
3. La carpeta de tipo se crea solo si hay un archivo de ese tipo, y cada archivo va en el tipo que describe su responsabilidad.
4. Las dependencias entre módulos van en un solo sentido, sin ciclos, y `shared/` no importa de ningún módulo (ver la dirección de arriba).
5. Se importa con el alias `@/…`; `./` solo entre archivos de la misma carpeta. No se usan `index.ts` que reexporten: se importa el archivo concreto, para no arrastrar componentes de cliente al servidor.
6. Los nombres de archivo usan notación de punto, `<nombre-en-kebab>.<tipo>.<ext>`, y dicen qué contienen (`ai-search.context.tsx`, `hotkey.hook.ts`). Los sufijos por carpeta están en [`convenciones/codigo/archivos`](.claude/skills/convenciones/codigo/archivos/SKILL.md); los archivos existentes no se renombran de paso.
7. Los tests van junto al archivo que prueban (`*.test.mjs`, `*.test.js`).

### Proxy y negociación de contenido (`src/proxy.ts`)

`src/proxy.ts` exporta una función (no un `middleware.ts` estándar) que se usa como middleware de Next.js. Redirige rutas con sufijo `.md` al endpoint `/llms.mdx/docs/...` y, si el cliente prefiere Markdown (`Accept: text/markdown`), reescribe la ruta a su equivalente MDX. La lógica de reescritura vive en `src/modules/docs/services/llms.ts`; `proxy.ts` solo la invoca.

### Validación de enlaces (`src/modules/docs/plugins/remark-validate-links.ts`)

Plugin remark que valida los enlaces markdown a `.md`/`.mdx` en cada build. Modo **híbrido** mientras los repos hermanos migran: acepta la ruta **física** (relativa al archivo, con `docs/`, p.ej. `../../compra/docs/flujo.mdx`) y la reescribe a su ubicación en `.generated/modules/`, y sigue aceptando la ruta **lógica** heredada (sin `docs/`). Los enlaces que no se pueden resolver (destino inexistente o fuera del nav) **no rompen el build**: se dejan como están y emiten un aviso `⚠ [enlaces]` con archivo, línea y la corrección sugerida cuando se puede. Pruebas: `node --test src/modules/docs/plugins/remark-validate-links.test.mjs`.

### Chat con IA (`src/app/api/chat/route.ts` + `src/modules/ai-chat/`)

El endpoint POST `/api/chat` busca páginas relevantes usando `getLLMText` de `src/modules/docs/services/llms.ts` y hace streaming de la respuesta via `@llmgateway/ai-sdk-provider`. Requiere `LLM_GATEWAY_API_KEY` en `.env.local`.

El panel de chat vive en `src/modules/ai-chat/`: `context/ai-search-context.tsx` (proveedor y hooks), `components/` (panel, input, message-list, trigger, markdown), `hooks/use-hotkey.ts` y los tipos compartidos con la ruta en `types/chat.ts`. Hoy ningún layout monta `AISearch`, `AISearchTrigger` ni `AISearchPanel`: el endpoint existe, pero la interfaz no está conectada a ninguna página.

## Environment

Copiar `.env.template` a `.env.local`:

| Variable | Descripción |
|---|---|
| `BACKEND_REPO` | Nombre de la carpeta hermana con el contenido (default: `backend`) |
| `API_URL` | URL base para el playground OpenAPI interactivo |
| `LLM_GATEWAY_API_KEY` | Clave para el gateway LLM del chat de IA |

El backend debe existir en `../<BACKEND_REPO>/` con un `docs/index.json` en su raíz (árbol de navegación) y fragmentos `[modulo]/docs/nav.json` por módulo.
