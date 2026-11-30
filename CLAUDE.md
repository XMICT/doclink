# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Genera symlinks y arranca el servidor en http://localhost:3000
npm run build        # Genera symlinks y construye para producción
npm run start        # Inicia el servidor de producción en el puerto 4000
npm run setup        # Solo regenera los symlinks y meta.json (sin servidor)
npm run types:check  # Verifica tipos TypeScript (fumadocs-mdx + next typegen + tsc)
npm run actividades  # Valida .activities/grafo.json y muestra el resumen (--todas, --github)
```

No hay suite de tests en este repositorio.

## Registro de actividades (`.activities/`)

Carpeta **local y privada**: está en `.gitignore`, no se versiona ni se publica. Si no existe en tu copia, omite esta sección.

Todo trabajo en este repo (fix, feat, refact…) queda registrado como un nodo en `.activities/grafo.json`. Convenciones completas en [`.activities/README.md`](.activities/README.md); el formato lo define `.activities/schema.json`.

**Al empezar una actividad:**
1. Busca en `grafo.json` si ya existe un nodo para ese trabajo. Si no, crea uno con el siguiente `DL-xxx` libre (nunca reutilices un ID). Incluye `titulo` (escenario desde la perspectiva del usuario, como en `COMMIT_STYLE.md`), `descripcion` de una o dos oraciones, `tipo`, `estado: en-curso` e `inicio`.
2. Agrega su arista `parte-de` hacia la épica que corresponda. Si ninguna encaja, propón una nueva `EP-xx` al usuario antes de crearla.
3. Agrega las aristas `depende-de`, `corrige`, `reemplaza` o `relacionada` solo cuando la relación sea real y verificable. No inventes relaciones.
4. La rama se llama solo con el folio (`DL-023`), sin prefijo de tipo ni slug, y parte de `origin/release`. El mismo ID va en el título del commit (`DL-023 Escenario…`).

**Al avanzar:** mantén actualizados `rama`, `pr`, `commits` (hashes tal como quedan en `dev`), `estado`, `cierre`, `version` y `docs`. Los análisis largos van en `.activities/docs/` y se enlazan desde `docs`; no se escriben dentro del JSON.

**Siempre:** actualiza `actualizado` con la fecha del día y ejecuta `npm run actividades` después de editar el grafo. No des por terminada la edición mientras reporte errores. Al usuario menciónale los avisos; no los corrijas sin preguntar.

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

Ver [`scripts/CLAUDE.md`](scripts/CLAUDE.md) para la documentación completa: árbol de navegación, creación de symlinks, expansión OpenAPI con caché incremental y marcadores custom (`type: model`, `parameters` con modelo Sequelize, `requestBody` con payload Joi/AJV, `type: catalog`).

### Estructura del código (`src/`)

El código sigue la estrategia «archivos fuera de `app`» de Next.js: `src/app/` solo define rutas (cada archivo importa de un módulo) y la lógica se agrupa por funcionalidad en `src/modules/`. Dentro de cada módulo (y de `shared/`) los archivos se separan por tipo, como pide `CODING_STYLE.md`.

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
