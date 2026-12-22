# DL-030-01 — Alcance

Esta tarea entrega el tramo previo del marco: capturar, definir y priorizar en un backlog fuera del repositorio. El marco completo, el reparto entre DL-030-01, DL-030-02 y DL-030-03 y las decisiones abiertas están en `../01-framework.md`; el contexto, en `01-analysis.md`.

**Decisiones tomadas:** el backlog vive en Linear, equipo XMI, y la versión sale de los tags de git (no de un milestone de Linear). DL-030 absorbe DL-029-03: su rama local no se toca y la descarta Carlos.

## Skill `planning`

Skill registrada en `.claude/skills/planning/`: `SKILL.md` orquesta (todas las fases opcionales, sugiere la siguiente y nombra el destino activo); `ideas/`, `requirement/` y `roadmap/` son sus fases; `destinations/linear.md` y `destinations/manual.md` dicen cómo se crea, lee, mueve y enlaza un elemento en cada destino.

| Fase | Entrada | Salida |
|------|---------|--------|
| `ideas` | Una idea, un dolor o un pendiente | Idea: qué duele, a quién, evidencia, tipo y módulos sugeridos |
| `requirement` | Una idea | Requerimiento: necesidad, criterio de "listo", qué no incluye, tareas candidatas con `tipo` y dependencias |
| `roadmap` | Requerimientos | Orden y prioridad; tareas candidatas listas para empezar |

- **Nunca escribe en `.tasks/`** ni asigna folios: la tarea nace en `task`.
- **Sin herramientas de Capy:** solo el MCP de Linear (destino `linear`) o la conversación (destino `manual`, que entrega el texto para copiarlo cuando Linear no está disponible).
- **Confirmación antes de crear o editar** cualquier elemento en Linear.

## Estructura en Linear (equipo XMI)

| Concepto del marco | En Linear |
|--------------------|-----------|
| Idea | Issue en estado **Triage** |
| Requerimiento | La misma issue, en **Backlog**, con la definición en su descripción |
| Tarea candidata | Sub-issue del requerimiento, con relaciones "blocked by" para las dependencias |
| Lista para empezar | **Todo**, con prioridad de Linear |
| Tarea en curso, en revisión, en release, liberada | **In Progress**, **In Review**, **In Release** (estado nuevo, tipo *started*, creado), **Done** |
| Descartada | **Canceled** |
| Tipo y módulos | Grupo `type` (selección única: `feature`, `bug`, `improvement`, `refactor`) y grupo `module` (selección múltiple: `navigation`, `openapi`, `playground`, `pipeline`, `ai-chat`, `workflow`); en GitHub son `kind/*` y `module/*` |
| Objetivo | Proyecto de Linear; al nacer el folio se nombra `DL-xxx · título` |
| Versión | No se modela: sale de los tags `vX.Y.Z` de git |

La clave de la issue (`XMI-n`) es la referencia de ida y vuelta con la tarea.

## Siembra del backlog

Se copian como ideas, cada una con la ruta y el commit de donde sale. **En esta tarea no se quita nada de `.tasks/`.**

| Origen | Elementos |
|--------|-----------|
| `01-idea.md` de la rama local `DL-029-03` (`77556e3`) | La idea completa como referencia de DL-030; aparte, lo que DL-030 no cubre: `reviewer` dentro del ciclo de `implementation`, fase `documentation` propia y retiro de `use-cases` |
| `nota` de DL-003-01 | Eliminar la rama `fix/openapi-module-isolation`, que duplica el cambio |
| `nota` de DL-025-01 y § Pendientes de `01-physical-links-evaluation.md` | Destinos fuera del nav (6 enlaces a `documentation/*.md`); corregir 2 enlaces híbridos y migrar 210 enlaces lógicos del repositorio hermano; pasar la validación de enlaces a estricto |
| `nota` de DL-027-01 | El build completo falla en el prerender por `{fecha}` en `tarjeta_almacen/docs/flujo.mdx` del backend; DL-027 como rama de mantenimiento |

## Cambios a las skills de `task`

Decididos por Carlos. El registro deja de llevar estado, ahora que eso lo cubre Linear:

- **Formato:** `.tasks/DL-xxx/` con `DL-xxx.md` (objetivo) y un entregable `DL-xxx-xx.md` por tarea: título, `tipo`, `modules`, relaciones y contenido. Sin épicas, estados, commits ni PR.
- **Sin comandos:** se retiran `npm run tasks`, `.tasks/index.js` y el hook `registry.js`.
- **Documentos de trabajo:** análisis, alcance, casos de uso e informes van en `.work/`, ignorado por git; Carlos los sube a Drive.
- **Fases y agentes:** se conservan `analysis`, `scope`, `implementation`, `use-cases` y todos los agentes. No se agrega una fase para documentar.
- **Migración** de las tareas anteriores al formato nuevo: DL-031-01.

El campo `origen` y los estados derivados de git que planteaba el diseño de DL-030-02 ya no aplican.

## Incrementos

| # | Entrega | Criterio de aceptación | Estado |
|---|---------|------------------------|--------|
| 1 | `planning` con destino `manual` | Desde Claude Code, una idea llega a tareas candidatas ordenadas en la conversación; `git status` queda limpio y no hay herramientas de Capy en `.claude/skills/planning/` | Hecho |
| 2 | Estructura de XMI | Los estados, grupos de etiquetas `type` y `module` y la convención de proyectos existen en XMI, creados con autorización de Carlos, y `destinations/linear.md` los describe | Hecho |
| 3 | Destino `linear` | Con el MCP de Linear, cada fase muestra el elemento y solo lo crea o edita tras confirmación; `roadmap` respeta las dependencias "blocked by" | Hecho, sin probar con una issue real (decisión de Carlos) |
| 4 | Siembra | Cada fila de "Siembra del backlog" existe en XMI con su referencia; `.tasks/` sin cambios | Parcial: 6 de 9 elementos creados en Triage (XMI-2 a XMI-7); faltan los 3 de DL-029-03 y la idea de referencia, a la espera de su `01-idea.md` |
| 5 | Skills de `task` con un entregable por tarea | Las skills, agentes y `CLAUDE.md` describen el formato nuevo; no queda ningún comando ni hook del registro; `.work/` está ignorado | Hecho, sin correr `/task` en una sesión nueva |
