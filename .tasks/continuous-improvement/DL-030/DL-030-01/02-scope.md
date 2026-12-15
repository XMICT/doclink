# DL-030-01 — Alcance

## Introducción

Este alcance convierte las decisiones de `01-analysis.md` en el marco de trabajo de doclink de punta a punta: siete fases desde que nace una idea hasta que se publica en una versión, con el backlog fuera del repositorio y `.tasks/` solo como trazabilidad. Lo que cambia no es código de `src/` ni de `scripts/`, sino las skills, procesos y agentes de `.claude/`, el hook y el comando del registro, y la documentación del flujo.

El marco es híbrido: todo lo que vive en el repositorio corre con `git`, `gh`, `npm`, `node` y el destino de backlog, desde Claude Code en la terminal de Carlos; un thread del Captain es una capa opcional que llama a las mismas skills. El contexto conceptual (huecos, clasificación de `.tasks/`, por qué cada decisión) está en `01-analysis.md` y no se repite aquí.

Este documento será la fuente para implementar cuando Carlos resuelva las **Decisiones abiertas** de su sección; hasta entonces es la propuesta de alcance. Al resolverlas se actualiza en su lugar y la sección desaparece.

| Fase | Qué entrega | Depende de |
|------|-------------|------------|
| 1 | El registro es solo trazabilidad: `origen`, estados posteriores al PR derivados de git, siguiente folio entre ramas | — |
| 2 | Skill `planning` (captura, definición, priorización) con destino de backlog intercambiable | Fase 1 |
| 3 | `task` y `submit-pr` arrancan desde un elemento del backlog y lo enlazan | Fases 1 y 2 |
| 4 | Skill `review` y agente `reviewer`: revisión independiente que compila los proyectos compatibles | Fase 3 |
| 5 | Proceso `integrate-release` | Fases 1 y 4 |
| 6 | Proceso `publish-version` | Fases 1 y 5 |
| 7 | Convenciones y `CLAUDE.md` describen el marco completo | Fases 1 a 6 |

```mermaid
flowchart LR
    F1[1 · Registro] --> F2[2 · planning] --> F3[3 · task ↔ backlog] --> F4[4 · review] --> F5[5 · integrate-release] --> F6[6 · publish-version] --> F7[7 · Convenciones]
    F1 --> F5
    F1 --> F6
```

- **La Fase 1 va primero** porque las fases 5 y 6 dependen de que el registro ya no necesite commits en `release`.
- **La Fase 2 antes que la 3** porque `task` necesita saber leer un elemento del backlog para enlazarlo.

## Glosario

| Término | Significado en esta tarea |
|---------|-------------------------------|
| Backlog | Las ideas, requerimientos y prioridades, fuera del repositorio |
| Elemento | Una entrada del backlog: idea, requerimiento o tarea candidata |
| Destino | Dónde vive el backlog (Linear, manual…); lo describe un archivo de `planning/destinations/` |
| Origen | La referencia de una tarea a su elemento del backlog (`XMI-42` o una URL) |
| Commit de integración | El commit que deja un PR en `release`: el squash `… (#N)` o "Merge pull request #N" |
| Proyecto compatible | Un repositorio con `docs/index.json` que doclink puede compilar como `BACKEND_REPO` (`backend`, `revisiones`, el futuro repositorio de pruebas) |
| Matriz de revisión | La lista de proyectos compatibles que la revisión compila en el equipo donde corre |

## Punto de partida: lo que el código hace hoy

Verificado el 2026-12-14 sobre la rama `DL-030-01` (= `origin/release` `1bfc7da`). Rutas relativas a la raíz de doclink.

| Pieza | Comportamiento actual | Consecuencia para esta tarea |
|-------|----------------------|----------------------------------|
| `.claude/skills/task/SKILL.md` | Orquesta `analysis`, `scope`, `implementation`, `use-cases`; PREGUNTA 1 crea la tarea al vuelo. La tabla de fases apunta a `analisis/`, `alcance/`, `implementacion/`, `casos-uso/`, que no existen | Fase 3: arranca desde el backlog y se corrigen las rutas |
| `.claude/skills/task/definition/SKILL.md` | Formato del registro; pide `commits` "tal como quedaron en `dev`" y estados escritos a mano | Fase 1: pasa a `task/registry/` con el formato nuevo |
| `.claude/skills/task/analysis/template.md` | Huecos con "**Pendiente** — decide" y "**Se descartó:** … la idea que se pospone" | Fase 1: lo pendiente y lo pospuesto remiten a un elemento del backlog |
| `.claude/hooks/registry.js` | Valida estructura y campos; `estado` obligatorio con 6 valores; sin git | Fase 1: acepta `origen` y `estado` almacenado reducido |
| `.tasks/index.js` | Compara `commits` contra `origin/main`; `--github` compara estados con PRs | Fase 1: deriva estados, versión y cierre del commit de integración; agrega `--siguiente` |
| `.claude/skills/processes/submit-pr/SKILL.md` | Abre el PR con `gh` tras confirmación y deja la tarea `en-revision`; etiqueta `mejora` inexistente como tipo | Fase 3: referencia al origen y tabla de etiquetas corregida |
| `.claude/agents/tester.md`, `use-case-runner.md` | Verifican dentro de `implementation` y contra `npm run dev` | Fase 4: `review` los reutiliza; el `reviewer` es nuevo |
| `.claude/skills/conventions/git/branches/SKILL.md` | Ciclo de 9 pasos con `dev` para probar; versión con commit `[vX.Y.Z]` | Fases 6 y 7 |
| Historial de `origin/release` | Todo PR desde el #10 deja `(#N)` al final del squash o "Merge pull request #N"; `v0.3.0` es tag del merge commit `dc810d7` en `main` | Fase 1: base de la derivación |
| `.env.template` | `BACKEND_REPO`, `API_URL`, `LLM_GATEWAY_API_KEY` | Fase 4: `DOCLINK_REVIEW_BACKENDS` |

## Arquitectura

### El marco de punta a punta

Contrato del flujo. "Claude" es Claude Code en la terminal de Carlos o un thread del crew del Captain, siguiendo las mismas skills.

| # | Fase | Entrada | Salida | Quién | Registro | Pieza |
|---|------|---------|--------|-------|----------|-------|
| 1 | Captura | Una idea, un dolor, un aviso del build, un pendiente que deja otra fase | Elemento **Idea**: qué duele, a quién, evidencia, épica sugerida | Cualquiera; Claude lo redacta | Backlog | `planning` → `ideas` |
| 2 | Definición | Una idea | Elemento **Requerimiento**: necesidad, criterio de "listo", qué no incluye, partición en objetivo y tareas candidatas con dependencias | Carlos con Claude | Backlog | `planning` → `requirement` |
| 3 | Priorización | Requerimientos definidos | Orden, prioridad, versión objetivo; elementos **Listos** para empezar | Carlos decide; Claude propone orden por dependencias y urgencia | Backlog | `planning` → `roadmap` |
| 4 | Tarea | Un elemento Listo (o un fix chico sin elemento) | Rama `DL-xxx-xx` desde `origin/release`, commits y PR a `release`; Carlos aprueba el alcance cuando lo hay | Claude (local o thread del crew) | `.tasks/` (`task.md` con `origen` y documentos del cambio); backlog: **En curso** | `task` + `processes/submit-pr` |
| 5 | Revisión | PR abierto | Veredicto con evidencia: pruebas, `types:check`, `build` contra la matriz, revisión del diff | Una sesión distinta de la que implementó; Carlos aprueba | Comentario en el PR; `.tasks/` deriva `en-revision`; backlog: **En revisión** | `review` + `reviewer` |
| 6 | Integración a `release` | PR aprobado y al día con `release` | Commit de integración `[DL-xxx-xx] … (#N)` | Carlos hace el merge; Claude verifica y prepara | git; `.tasks/` deriva `en-release`; backlog: **En release** | `processes/integrate-release` |
| 7 | Versión en `main` | Tareas en `release` que Carlos decide publicar (objetivo cumplido o urgencia) | `package.json` con `X.Y.Z`, PR `release` → `main`, tag `vX.Y.Z`, notas | Carlos decide corte y número; Claude prepara | git (tag); `.tasks/` deriva `liberada` y `version`; backlog: **Liberada** | `processes/publish-version` |

Un `hotfix` recorre el mismo camino con un solo elemento y una versión de parche inmediata.

```mermaid
stateDiagram-v2
    direction LR
    state "Backlog externo" as B {
        Idea --> Requerimiento
        Requerimiento --> Listo
        Idea --> Descartada
    }
    state ".tasks/ + git" as R {
        en_curso --> en_revision: pr en task.md
        en_revision --> en_release: commit de integración en origin/release
        en_release --> liberada: contenido en origin/main (tag = version)
        en_curso --> descartada
    }
    Listo --> en_curso: la tarea arranca (folio)
```

`en_curso` y `descartada` se escriben en `task.md`; `en_revision`, `en_release` y `liberada` los deriva `npm run tasks` (Decisión 6 del análisis).

### Módulos afectados

| Módulo o carpeta | Tipo | Acción | Fase |
|--------|------|--------|------|
| `.claude/hooks/registry.js` | Existente | Acepta `origen`; `estado` almacenado `en-curso` o `descartada` (los demás valores, tolerados como históricos) | 1 |
| `.tasks/index.js` | Existente | Deriva estados, `version` y `cierre`; `--siguiente` | 1 |
| `.claude/skills/task/definition/` → `task/registry/` | Existente | Se renombra y describe el formato de trazabilidad | 1 |
| `.claude/skills/task/analysis/template.md` | Existente | Pendientes y pospuestos remiten al backlog | 1 |
| `.claude/skills/planning/` | Nuevo | Skill registrada con `ideas`, `requirement`, `roadmap` y `destinations/` | 2 |
| `.claude/skills/task/SKILL.md` | Existente | Arranque desde el backlog, atajo, rutas corregidas | 3 |
| `.claude/skills/processes/submit-pr/` | Existente | Origen en el PR, etiquetas | 3 |
| `.claude/skills/review/` | Nuevo | Skill registrada de revisión | 4 |
| `.claude/agents/reviewer.md` | Nuevo | Revisa el diff contra convenciones y alcance | 4 |
| `.claude/skills/processes/integrate-release/` | Nuevo | Proceso de integración | 5 |
| `.claude/skills/processes/publish-version/` | Nuevo | Proceso de versión | 6 |
| `.claude/skills/processes/SKILL.md` | Existente | Índice con los procesos nuevos | 5, 6 |
| `.claude/skills/conventions/git/` (`branches`, `commits`) | Existente | Ciclo de 7 fases, papel de `dev`, título del commit de integración | 7 |
| `CLAUDE.md` | Existente | Sección "Flujo de trabajo" y "Registro de tareas" | 7 |

### Estructura de alto nivel

```
.claude/
├── agents/
│   └── reviewer.md                    (nuevo) 4
├── hooks/
│   ├── registry.js                    (modificado) 1
│   └── registry.test.js               (nuevo) 1
└── skills/
    ├── planning/                      (nuevo) 2
    │   ├── SKILL.md                   orquestador; nombra el destino activo
    │   ├── ideas/                     captura
    │   ├── requirement/               definición
    │   ├── roadmap/                   priorización
    │   └── destinations/              linear.md · manual.md
    ├── task/
    │   ├── SKILL.md                   (modificado) 3
    │   ├── registry/                  (renombrado desde definition/) 1
    │   └── analysis/template.md       (modificado) 1
    ├── review/                        (nuevo) 4
    ├── processes/
    │   ├── SKILL.md                   (modificado) 5, 6
    │   ├── submit-pr/                 (modificado) 3
    │   ├── integrate-release/         (nuevo) 5
    │   └── publish-version/           (nuevo) 6
    └── conventions/git/               (modificado) 7
.tasks/index.js                        (modificado) 1
.env.template                          (modificado) 4
CLAUDE.md                              (modificado) 7
```

### Convenciones transversales

- **Sin herramientas de Capy en el repositorio.** Ninguna skill, proceso o agente nombra herramientas de Capy; los efectos externos usan `git`, `gh` y el destino de backlog. Se verifica con una búsqueda en `.claude/` en cada fase.
- **Destino intercambiable.** Las fases de `planning` y las piezas que sincronizan el backlog (`task`, `review`, `integrate-release`, `publish-version`) describen operaciones abstractas (crear elemento, leer elemento, cambiar estado, enlazar folio o PR); cada archivo de `destinations/` dice cómo se hacen en su destino. El destino `manual` entrega el texto en la conversación y el usuario lo copia; es el respaldo cuando el destino activo no está disponible.
- **Confirmación antes de cada efecto externo**, como `submit-pr`: crear o mover un elemento del backlog, comentar un PR, subir la versión, abrir el PR a `main`, poner el tag. Lo que solo lee no pide confirmación.
- **Sin commits en `main`, `release` ni `dev`**, como ya dice `conventions/git`; la Fase 1 es la que lo hace posible para el registro.
- **Capa opcional de Capy**, fuera del repositorio: una skill en el drive del Captain que asigna cada fase a un thread (captura y priorización en el Captain, una tarea por thread del crew, la revisión en un thread distinto) y llama a las skills del repositorio.
- Los nombres de archivos y carpetas son propuestos; la implementación los ajusta según `conventions/code`.

### Registro, formatos y entorno afectados

No cambia ningún formato del backend ni del contenido que doclink renderiza. Cambia el formato de `task.md` y el entorno local:

```markdown
---
id: DL-031-01
tipo: feat
titulo: Escenario desde la perspectiva del usuario
estado: en-curso            # se escribe solo en-curso o descartada
rama: DL-031-01
pr: 31                      # lo escribe submit-pr en la rama, antes del merge
origen: XMI-42              # nuevo, opcional: elemento del backlog (clave o URL)
inicio: 2026-12-20
nota: Solo hechos del cambio; nada pendiente.
relaciones:
  - tipo: depende-de
    a: DL-030-01
---

Qué problema se resolvió o qué se agregó.
```

| Formato, contenido o variable | Cambio | Fase |
|-------------------------------|--------|------|
| `origen` en `task.md` | Nuevo, opcional, texto libre (clave o URL) | 1 |
| `estado` en `task.md` | Se escribe `en-curso` o `descartada`; `en-revision`, `en-release` y `liberada` se derivan. Los valores ya escritos se toleran y, si no coinciden con lo derivado, avisan | 1 |
| `commits`, `version`, `cierre` | Opcionales; solo hacen falta en tareas sin PR (DL-015-01). Si existen y no coinciden con lo derivado, avisan | 1 |
| `npm run tasks -- --json` | Cada tarea trae `integracion` (hash), `estado`, `version` y `cierre` derivados | 1 |
| `npm run tasks -- --siguiente` | Nuevo: siguiente folio libre de objetivo mirando `.tasks/` en todas las ramas `origin/*` | 1 |
| `DOCLINK_REVIEW_BACKENDS` en `.env.local` | Nueva: carpetas hermanas que la revisión compila, separadas por coma (p. ej. `backend,revisiones`). La skill lee solo esa línea | 4 |

---

## Decisiones abiertas

Las decide Carlos antes de implementar; cada una lleva la recomendación. Al resolverlas se reflejan en las fases y esta sección se retira.

1. **Destino del backlog.** Opciones: Linear (equipo XMICT, key XMI) · carpeta de Markdown en el drive del proyecto · GitHub Issues de `xmict/doclink`. **Recomendación: Linear**, con este mapeo: idea y requerimiento = issue del equipo XMI (estado Triage → Backlog), objetivo = proyecto de Linear, tareas candidatas = sub-issues, prioridad = prioridad de Linear, versión objetivo = milestone del proyecto o ciclo. Tiene MCP en Claude Code y en Capy, prioridades y estados nativos; el destino `manual` cubre cuando no esté disponible.
2. **DL-029-03 (rama local sin push).** Opciones: DL-030 la absorbe · siguen las dos. **Recomendación: absorberla.** No se hace push de `DL-029-03`; su `01-idea.md` es el primer elemento del backlog; sus nombres (`planning`: `ideas`, `requirement`, `roadmap`) ya están aquí, y sus decisiones internas de `task` (`reviewer` en el ciclo de `implementation`, fase `documentation`, retiro de `use-cases`) se resuelven dentro de la Fase 4 o como una tarea `DL-030-02`.
3. **Cuándo nace el folio.** Opciones: al arrancar la tarea · reservado en `roadmap`. **Recomendación: al arrancar**, con `npm run tasks -- --siguiente` mirando las ramas remotas; el backlog usa su propia clave y `origen` une ambos. Reservar folios obliga a sincronizar dos registros.
4. **Papel de `dev`.** Opciones: retirarla de las convenciones · mantenerla para probar varias tareas juntas. **Recomendación: retirarla.** No recibe nada desde el 2026-11-03, lleva 18 commits que no están en `release` y la revisión compila la rama de la tarea; probar varias juntas ocurre en `release` antes de la versión.
5. **Cómo entra el commit de versión.** Opciones: rama `vX.Y.Z` desde `origin/release` con PR a `release` · commit directo en `release` como en `v0.3.0`, documentado como excepción. **Recomendación: rama y PR.** Con la Fase 1 ese commit solo cambia `package.json` y las notas; el PR respeta "nadie directo en `release`" y da un punto para revisar las notas.
6. **Qué documentos de análisis se quedan en `.tasks/`.** Opciones: los que explican el cambio entregado, con huecos cerrados · ninguno (todo análisis al backlog). **Recomendación: los que explican el cambio**; sin ellos un agente ve el commit pero no el porqué.
7. **Revisión: obligatoria y dónde queda el veredicto.** Opciones: obligatoria para todo PR salvo `chore` del registro, veredicto en comentario del PR · documento `NN-review.md` en `.tasks/`. **Recomendación: comentario en el PR**; el veredicto es un hecho de la revisión, no contexto del código, y GitHub ya lo enlaza con el commit de integración.
8. **Quién ejecuta el merge a `release`.** Opciones: Carlos en GitHub · Claude con `gh pr merge --squash` tras confirmación. **Recomendación: Carlos**, como hoy; `integrate-release` verifica, prepara el título y sincroniza después.

---

## Fase 1 — El registro es solo trazabilidad

**Entrega:** `npm run tasks` lleva de cualquier commit de `release` o `main` a su tarea, deriva los estados posteriores al PR y el registro ya no pide guardar backlog.
**Depende de:** —
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

#### Contrato

El formato de `task.md` y las opciones de `npm run tasks` de "Registro, formatos y entorno afectados".

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | `npm run tasks` ya no avisa de DL-017-01, DL-018-01 ni DL-019-01, sin editar sus nodos | Derivación | `npm run tasks` |
| 2 | DL-029-01 y DL-029-02 aparecen `en-release` (PR #28 integrado) sin editar sus nodos, y `--github` deja de avisar de ellas | Derivación | `npm run tasks` y `npm run tasks -- --github` |
| 3 | Una tarea cuyo commit de integración está en `origin/main` sale `liberada` con la `version` del primer tag que lo contiene y `cierre` = fecha de ese commit | Derivación | `node --test .claude/hooks/registry.test.js` con un repositorio git temporal |
| 4 | `estado: descartada` escrito a mano prevalece (DL-010-01 sigue descartada) | Derivación | `npm run tasks -- --todas` |
| 5 | Un `estado`, `version` o `cierre` escrito que contradice lo derivado produce aviso, no error | Derivación | `node --test` |
| 6 | `origen` se acepta; un campo desconocido sigue siendo error del hook | Formato | `node --test` |
| 7 | `npm run tasks -- --siguiente` devuelve el siguiente objetivo libre contando `.tasks/` de todas las ramas `origin/*` | Siguiente folio | `node --test` con ramas temporales |
| 8 | `task/registry/SKILL.md` describe solo trazabilidad y nombra lo que no entra (ideas, pendientes, propuestas); ninguna referencia a `task/definition` queda en `.claude/` ni en `CLAUDE.md` | Formato | Búsqueda en el repositorio |
| 9 | La plantilla de análisis remite lo **Pendiente** y lo pospuesto a un elemento del backlog | Formato | Revisión del archivo |

### Implementación

#### Funcionalidad 1.1 — Derivación desde git

**Registro (`.tasks/index.js`)**
- Por cada tarea con `pr`, busca en la historia de primer padre de `origin/release` el commit cuyo título termina en `(#N)` o es "Merge pull request #N"; si existe, la tarea está `en-release`; si además está en `origin/main`, `liberada`, con `version` = primer tag `vX.Y.Z` que lo contiene y `cierre` = su fecha.
- Sin commit de integración y con `pr`: `en-revision`. Sin `pr`: lo escrito. Las tareas sin PR (DL-015-01) siguen usando `commits`.
- Las comparaciones actuales contra `origin/main` pasan a comparar lo escrito contra lo derivado; todo desacuerdo es aviso.

**Hook (`.claude/hooks/registry.js`)**
- Acepta `origen`; mantiene la validación estructural sin git para que siga siendo rápido.

#### Funcionalidad 1.2 — Siguiente folio entre ramas

**Registro (`.tasks/index.js`)**
- `--siguiente` lista las carpetas `DL-xxx` de `.tasks/` en el árbol de trabajo y en cada `origin/*` (`git ls-tree`) y devuelve el siguiente.

#### Funcionalidad 1.3 — Formato de trazabilidad

**Skills (`.claude/skills/task/`)**
- `definition/` pasa a `registry/` con el formato nuevo, la regla de qué entra y qué no (Decisión 1 del análisis) y `origen`.
- `analysis/template.md` y `analysis/SKILL.md`: un hueco que depende de otro se resuelve con "**Pendiente** — decide: <quién> · <elemento del backlog>", y lo pospuesto se captura con `planning` en vez de quedar en el documento.

---

## Fase 2 — Captura, definición y priorización

**Entrega:** desde Claude Code, sin Capy, una idea llega a ser un elemento Listo en el backlog pasando por `ideas`, `requirement` y `roadmap`.
**Depende de:** Fase 1, por el formato de `origen` y la regla de qué no entra al registro
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

#### Contrato

Campos de un elemento, independientes del destino:

| Etapa | Campos |
|-------|--------|
| Idea | título, qué duele, a quién, evidencia, épica sugerida, origen de la idea (conversación, aviso, tarea) |
| Requerimiento | necesidad, criterio de "listo", qué no incluye, objetivo y tareas candidatas con dependencias y `tipo` |
| Listo | prioridad, versión objetivo, orden respecto a los demás |

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | `/planning` sin argumentos ofrece capturar, definir o priorizar y sugiere la siguiente fase según el estado del elemento | Orquestador | Sesión de Claude Code |
| 2 | Con el destino `manual`, cada fase entrega el elemento completo en la conversación y no escribe nada en `.tasks/` | Destinos | Sesión de Claude Code; `git status` limpio |
| 3 | Con el destino Linear, cada fase muestra el elemento y solo lo crea o edita tras confirmación | Destinos | Sesión de Claude Code con el MCP de Linear, sobre un elemento de prueba que Carlos autorice |
| 4 | `roadmap` propone un orden que respeta las dependencias declaradas y no asigna folios | Priorización | Sesión con tres elementos dependientes |
| 5 | Ningún archivo de `planning/` nombra herramientas de Capy | Todas | Búsqueda en `.claude/skills/planning/` |

### Implementación

**Skills (`.claude/skills/planning/`)**
- `SKILL.md`: orquestador al estilo de `task` (todas las fases opcionales, sugiere la siguiente) y nombra el destino activo.
- `ideas/`, `requirement/`, `roadmap/`: una fase cada una, con su gate y su salida.
- `destinations/linear.md` y `destinations/manual.md`: cómo se crea, lee, mueve y enlaza un elemento en cada destino, con el mapeo de la Decisión abierta 1.

---

## Fase 3 — La tarea nace de un elemento del backlog

**Entrega:** `task` arranca desde un elemento Listo, guarda su `origen` y lo mueve a En curso; `submit-pr` lo enlaza en el PR.
**Depende de:** Fases 1 y 2, por `origen` y por la lectura del destino
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | "Iniciar nueva tarea" ofrece los elementos Listos del backlog y, al elegir uno, crea `task.md` con `titulo`, descripción, `tipo` y `origen` tomados del elemento | Arranque | Sesión de Claude Code con el destino `manual` y con Linear |
| 2 | El atajo "trabajo chico" crea la tarea sin elemento y sin `origen` | Arranque | Sesión de Claude Code |
| 3 | El folio sale de `npm run tasks -- --siguiente` | Arranque | Sesión con una rama remota que ya usa el siguiente folio |
| 4 | Las rutas de fases en `task/SKILL.md` apuntan a carpetas que existen | Arranque | Búsqueda de `analisis/`, `alcance/`, `implementacion/`, `casos-uso/` sin resultados |
| 5 | El PR de `submit-pr` lleva una línea con el origen en Objetivo y la etiqueta sale de una tabla con solo `tipo` válidos | PR | Resumen del paso 5 de `submit-pr` |

### Implementación

**Skills**
- `task/SKILL.md`: PREGUNTA 1 lee el backlog por el destino activo; el atajo; el paso de `task.md` agrega `origen`; el elemento pasa a En curso con confirmación.
- `processes/submit-pr/SKILL.md`: origen en la descripción y tabla de etiquetas por `tipo` válido.

---

## Fase 4 — Revisión independiente

**Entrega:** con el PR abierto, `review` compila la rama contra la matriz, revisa el diff con el `reviewer` y deja un veredicto en el PR.
**Depende de:** Fase 3, porque revisa PRs abiertos con el formato nuevo
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | `review` se niega a correr en la misma sesión que implementó la tarea y lo dice | Revisión | Sesión de Claude Code tras `implementation` |
| 2 | Compila la rama con `npm run build` por cada proyecto de `DOCLINK_REVIEW_BACKENDS` y reporta resultado por proyecto, distinguiendo fallos de la rama de fallos que ya existen en `origin/release` | Matriz | Corrida sobre una rama real con dos proyectos |
| 3 | Corre `node --test` de las tres carpetas de pruebas y `npm run types:check` | Matriz | Corrida sobre una rama real |
| 4 | El `reviewer` reporta hallazgos del diff contra `conventions/code`, `conventions/architecture` y el `NN-scope.md` si existe, sin editar código | Diff | Corrida sobre una rama real |
| 5 | El veredicto se publica como comentario del PR con `gh` solo tras confirmación; sin `gh`, se entrega en la conversación | Veredicto | Corrida sobre un PR de prueba |
| 6 | Sin `DOCLINK_REVIEW_BACKENDS`, la revisión usa `BACKEND_REPO` y lo advierte | Matriz | Corrida sin la variable |

### Implementación

**Skills (`.claude/skills/review/`)**
- `SKILL.md`: gate (PR abierto, sesión distinta), matriz, diff, veredicto y sincronización del elemento a En revisión.

**Agentes**
- `reviewer.md`: nuevo, solo lectura más `node --test`, `types:check` y `build`; emite Aprobado o Cambios con evidencia.
- `tester.md` y `use-case-runner.md` se reutilizan si el PR trae `NN-use-cases.md`. Si Carlos confirma la Decisión abierta 2, aquí se decide también el `reviewer` dentro del ciclo de `implementation`.

**Entorno**
- `.env.template`: `DOCLINK_REVIEW_BACKENDS`. El repositorio de pruebas futuro entra a la matriz como proyecto fijo.

---

## Fase 5 — Integración a `release`

**Entrega:** un proceso que verifica que el PR puede integrarse, prepara el título y, tras el merge de Carlos, confirma la integración y sincroniza el backlog.
**Depende de:** Fase 1 (estado derivado) y Fase 4 (veredicto)
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | Se detiene si el PR no tiene veredicto Aprobado de la revisión, no está al día con `origin/release` o hay checks fallidos | Verificación | Corrida sobre PRs en cada caso |
| 2 | Propone el título del squash `[DL-xxx-xx] …` y nunca ejecuta el merge por su cuenta (Decisión abierta 8) | Integración | Corrida sobre un PR aprobado |
| 3 | Tras el merge, `npm run tasks` muestra la tarea `en-release` sin ningún commit nuevo en `release` | Integración | Corrida tras un merge real |
| 4 | El elemento del backlog pasa a En release con confirmación | Backlog | Destino `manual` y Linear |

### Implementación

**Procesos (`.claude/skills/processes/integrate-release/`)**
- Rutina de verificación, título, espera del merge y confirmación con `npm run tasks`.

---

## Fase 6 — Versión en `main`

**Entrega:** un proceso que arma la versión: qué entra, qué número, notas, `package.json`, PR `release` → `main` y tag.
**Depende de:** Fase 1 (liberada derivada) y Fase 5
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | Lista las tareas en `release` que no están en `main` (hoy DL-027-01, DL-028-01, DL-029-01, DL-029-02) agrupadas por objetivo, con sus `tipo` | Corte | Corrida en seco sobre `origin/release` |
| 2 | Propone el semver con la tabla de `branches` y espera la confirmación de Carlos | Corte | Corrida en seco |
| 3 | El commit de versión cambia solo `package.json` y entra según la Decisión abierta 5; el PR `release` → `main` lleva el título `[vX.Y.Z] …` y las notas | Publicación | Corrida en seco que muestra los comandos sin ejecutarlos |
| 4 | El tag `vX.Y.Z` se pone en el commit de `main` tras el merge y solo con confirmación | Publicación | Corrida real en la siguiente versión |
| 5 | Tras el tag, `npm run tasks` muestra esas tareas `liberada` con `version` sin editar sus nodos, y `--github` ya no avisa de un PR de versión sin tarea | Registro | `npm run tasks -- --github` |
| 6 | Los elementos del backlog pasan a Liberada con la versión, con confirmación | Backlog | Destino `manual` y Linear |

### Implementación

**Procesos (`.claude/skills/processes/publish-version/`)**
- Rutina de corte, número, notas, commit de versión, PR a `main`, tag y sincronización.

**Registro (`.tasks/index.js`)**
- `--github` reconoce los PRs `release` → `main` como PR de versión y no les pide tarea.

---

## Fase 7 — El marco queda documentado

**Entrega:** `CLAUDE.md` y `conventions/git` describen las siete fases y nada contradice el marco.
**Depende de:** Fases 1 a 6
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | `CLAUDE.md` resume el marco (tabla de fases) y lista `planning`, `review`, `reviewer` y los procesos nuevos | Documentación | Revisión del archivo |
| 2 | `branches` reemplaza el ciclo de 9 pasos por las 7 fases y refleja la Decisión abierta 4 sobre `dev` | Documentación | Revisión del archivo |
| 3 | `commits` define el título del commit de integración y del de versión | Documentación | Revisión del archivo |
| 4 | Ninguna skill dice que el estado posterior al PR se edita a mano ni que los hashes se toman "como quedaron en `dev`" | Documentación | Búsqueda en `.claude/` y `CLAUDE.md` |

### Implementación

**Documentación** — la escribe el agente `documenter` al cerrar las fases anteriores, como pide `implementation`.

---

## Entregables transversales

- Variable nueva `DOCLINK_REVIEW_BACKENDS` en `.env.template` (Fase 4). Sin dependencias nuevas en `package.json`.
- Migrar el contenido actual de `.tasks/` (notas con pendientes de DL-003-01, DL-025-01 y DL-027-01; § Pendientes de `01-physical-links-evaluation.md`; valores escritos que la Fase 1 vuelve derivados) es una tarea aparte, después de la Fase 2, cuando el backlog exista.
- La capa opcional de Capy (skill del Captain en su drive) se escribe al final y no forma parte del repositorio.
- La documentación de doclink que cambie la genera `implementation` con el agente `documenter`; los casos de uso, si se piden, `use-cases`.
