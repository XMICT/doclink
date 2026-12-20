# Destino `linear`

El backlog vive en el equipo **XMICT** de Linear (clave `XMI`), a través del MCP de Linear. Las fases no cambian: este archivo dice cómo se hace cada operación en Linear. Si el MCP no responde, el respaldo es el destino [`manual`](manual.md).

**Confirmación:** crear o editar una issue, un proyecto o un comentario (`save_issue`, `save_project`, `save_comment`) requiere mostrar antes el elemento completo y recibir un "sí" explícito. Leer (`list_issues`, `get_issue`, `list_issue_statuses`, `list_issue_labels`) no pide confirmación. Antes de crear, busca con `list_issues` (parámetro `query`, equipo `XMI`) si ya existe un elemento parecido, para no duplicar, incluidos los `Canceled` (una idea rechazada antes se cita, no se recrea).

## Estructura

| Concepto del marco | En Linear | Cómo |
|---|---|---|
| Idea | Issue en **Triage** | `save_issue` con `state: Triage`; la descripción lleva los campos de `ideas` (paso 5) |
| Requerimiento | La misma issue, en **Backlog** | `save_issue` con `id` y `state: Backlog`; la definición (plantilla de `requirement`) va en la descripción |
| Tarea candidata | **Sub-issue** del requerimiento | `save_issue` con `parentId: XMI-n`; título de escenario, descripción de una o dos oraciones, criterios en la descripción |
| Dependencia entre candidatas | Relación **blocked by** | `blockedBy: [XMI-n]` en `save_issue` (solo agrega; para quitar, `removeBlockedBy`) |
| Lista para empezar | **Todo** con prioridad | `state: Todo`, `priority` (1 Urgent · 2 High · 3 Medium · 4 Low) |
| Grupo Ahora / Siguiente / Después | **Todo** = Ahora; **Backlog** = Siguiente o Después | Una línea `**Grupo:** Siguiente` o `**Grupo:** Después` al inicio de la descripción de las que están en Backlog |
| Módulos que toca | Etiquetas del grupo **`module`** | `labels` o `addLabels` con una o varias de las seis (abajo); el grupo es de selección múltiple |
| Objetivo (`DL-xxx`) | **Proyecto** | `save_project` con `addTeams: [XMI]`; se crea cuando nace el folio y se nombra `DL-xxx · título` |
| Tipo | Etiqueta del grupo **`type`** | `labels` con una sola: `feature`, `bug`, `improvement` o `refactor`. `feat` → feature · `fix` y `hotfix` → bug · `refact` → refactor · `chore` y `recovery` → sin etiqueta. `improvement` es la mejora puntual a algo que ya existe |
| Versión | No se modela | Sale de los tags `vX.Y.Z` de git |

### Estados

| Etapa del marco | Estado en Linear | Tipo |
|---|---|---|
| Idea | `Triage` | triage |
| Requerimiento | `Backlog` | backlog |
| Lista (Ahora) | `Todo` | unstarted |
| Tarea en curso | `In Progress` | started |
| Tarea en revisión | `In Review` | started |
| Integrada a `release` | `In Release` | started |
| Liberada en `main` | `Done` | completed |
| Descartada | `Canceled` (con un comentario del motivo) | canceled |

`Duplicate` se usa para ideas repetidas, con `duplicateOf`.

### Etiquetas

Las mismas que en GitHub y en `task.md`, con otra escritura: en GitHub llevan prefijo (`kind/`, `module/`) porque allí las etiquetas son planas; en Linear se separan en grupos.

| Grupo | Selección | Etiquetas | En GitHub |
|---|---|---|---|
| `type` | Única | `feature`, `bug`, `improvement`, `refactor` | `kind/feature`, `kind/bug`, `kind/improvement`, `kind/refactor` |
| `module` | Múltiple | `navigation`, `openapi`, `playground`, `pipeline`, `ai-chat`, `workflow` | `module/…` (por crear) |

| Etiqueta de módulo | Qué cubre |
|---|---|
| `navigation` | `nav.json`, sidebar y enlaces entre páginas |
| `openapi` | Lectura, expansión y páginas de specs OpenAPI |
| `playground` | Playground interactivo de la referencia de APIs |
| `pipeline` | `scripts/` y el build |
| `ai-chat` | `/api/chat` y su panel |
| `workflow` | `.claude/`, `.tasks/` y convenciones del proyecto |

Un cambio lleva **un** tipo y **uno o varios** módulos. Si ningún módulo encaja, se propone uno nuevo al usuario antes de crear la etiqueta.

## Operaciones

| Operación | Cómo se hace |
|---|---|
| **Crear** | `save_issue` (sin `id`) con `team: XMI`, `title`, `description`, `state` y `labels`; mostrar el resultado con su clave `XMI-n` |
| **Leer** | `list_issues` con `team: XMI` y `state`, `label` o `query`; `get_issue` para una concreta. Las ideas pendientes están en `state: Triage`; las listas, en `Todo` |
| **Mover** | `save_issue` con `id` y el `state` nuevo; mostrar el antes y el después |
| **Repriorizar** | `save_issue` con `id` y `priority`; los cambios por lote se confirman juntos |
| **Enlazar entre elementos** | `parentId` para candidatas y `blockedBy` para dependencias; `relatedTo` para referencias sueltas |
| **Enlazar con una tarea** | La clave `XMI-n` es la referencia hacia `origen` de `task.md` (cuando exista el campo, DL-030-02). Al arrancar la tarea: `save_issue` a `In Progress` y un comentario (`save_comment`) con el folio `DL-xxx-xx` y la rama. Después, con el PR: `links` con la URL |
| **Liberar** | `save_issue` a `Done` y un comentario con la versión (`vX.Y.Z`) |
| **Descartar** | `save_issue` a `Canceled` y un comentario con el motivo |

## Qué hace cada fase con Linear

Siempre se muestra el elemento completo antes de escribir y se espera el "sí" del usuario; los pasos de lectura corren sin preguntar.

| Fase | Lee | Escribe (tras confirmar) |
|---|---|---|
| `ideas` | `list_issues` con `team: XMI` y `query` para buscar parecidas, incluidas `Canceled` y `Duplicate` | Crea la issue en `Triage` con la ficha de la idea en la descripción y el tipo y los módulos sugeridos como etiquetas; si ya existe una parecida, edita esa en lugar de crear otra |
| `requirement` | `get_issue` de la idea; `list_issues` con `parentId` para ver candidatas ya creadas | Pasa la issue a `Backlog` con la definición en la descripción y crea las candidatas como sub-issues (`parentId`), una por una y en orden, para poder poner `blockedBy` hacia las que ya existen |
| `roadmap` | `list_issues` por `state` (`Backlog`, `Todo`) y `get_issue` con `includeRelations: true` para leer los "blocked by" de cada candidata | Mueve a `Todo` y fija `priority` solo a las candidatas **Listas**; escribe `**Grupo:**` en las de `Backlog`. Todos los cambios del orden se muestran juntos y se confirman en lote |

**Dependencias en `roadmap`:**

- Una candidata solo pasa a `Todo` si todas las issues que la bloquean (`blockedBy`) están en `Done` o `In Release`, o salen en el mismo lote y antes que ella. Si no, se queda en `Backlog` y se explica qué la bloquea.
- Si el orden pedido contradice un "blocked by", se muestra el conflicto y se propone subir primero la bloqueante. No se quita la relación sin que el usuario lo pida (`removeBlockedBy`).
- Una issue sin relaciones declaradas no se supone independiente: se pregunta si alguna dependencia falta antes de marcarla Lista.

## Reglas

- **La clave de Linear (`XMI-n`) y el folio (`DL-xxx-xx`) son distintos.** El folio nace en `task` al arrancar la tarea; `planning` nunca lo asigna ni lo escribe en una issue antes de ese momento.
- **Una sola fuente de estado.** Para una tarea en curso o posterior, el registro del repositorio y git mandan; la issue se mueve para reflejarlos, no al revés.
- **Descripciones para personas.** Frases cortas, el mismo término para lo mismo; el detalle técnico para agentes va en una sección plegable `>>> Notas para agentes` al final.
- **Nada de `.tasks/`.** Este destino solo escribe en Linear.
