# DL-030-01 — Análisis

Hoy doclink tiene un flujo bien definido para el tramo central: la skill `task` lleva una tarea `DL-xxx-xx` ya creada por análisis, alcance, implementación y casos de uso, y `processes/submit-pr` la cierra con un PR hacia `release`. No hay nada antes (de dónde sale la tarea, quién la prioriza) ni después (quién la revisa compilando proyectos reales, quién la integra a `release` y cómo se publica una versión en `main`). Además, `.tasks/` mezcla la trazabilidad con notas de backlog y decisiones. Esta tarea define el marco completo, híbrido, con el backlog fuera del repositorio y `.tasks/` solo como trazabilidad.

**Documentos relacionados:** `02-scope.md` (fases del marco, piezas nuevas, incrementos y decisiones abiertas).

Verificado el 2026-12-14 sobre `origin/release` (`1bfc7da`) y `origin/main` (`dc810d7`, tag `v0.3.0`).

---

## Planteamiento

### El problema que resolvemos

Carlos no tiene dónde dejar una idea, convertirla en tareas y decidir su orden sin ensuciar el repositorio, y nada lo acompaña después del PR: la revisión, la integración a `release` y la publicación de la versión se hacen a mano y el registro se queda atrás (hoy `DL-029-01` y `DL-029-02` siguen `en-revision` aunque su PR se integró el 2026-12-10). Un agente que ve un commit no siempre llega a su tarea correcta (los avisos de `DL-017-01`, `DL-018-01` y `DL-019-01`).

### El objetivo

Que cualquier trabajo de doclink recorra siete fases con entrada, salida, responsable y registro definidos (captura → definición → priorización → tarea → revisión → integración a `release` → versión en `main`), que funcione igual desde Claude Code en la terminal de Carlos que desde un thread del Captain, y que `npm run tasks` lleve de cualquier commit de `release` o `main` a su tarea sin avisos falsos.

---

## Punto de partida

### De qué depende esta tarea

```mermaid
flowchart LR
    dl023["DL-023 · registro de tareas"]:::hecha --> dl029a["DL-029-01 · skills y agentes"]:::hecha
    dl029a --> dl029b["DL-029-02 · registro por carpetas"]:::hecha
    dl029b --> actual["DL-030-01 · esta tarea"]:::actual
    dl029c["DL-029-03 · idea de planning (solo rama local)"]:::pendiente -.-> actual

    classDef hecha fill:#d1fae5,stroke:#059669,color:#064e3b
    classDef actual fill:#dbeafe,stroke:#2563eb,stroke-width:3px,color:#1e3a8a
    classDef pendiente fill:#f3f4f6,stroke:#9ca3af,stroke-dasharray:4 3,color:#374151
```

Verde = integrada en `release` o liberada · azul = esta tarea · gris punteado = existe solo en una rama local sin push (no se puede declarar como relación: el hook la marcaría como nodo inexistente).

| Tarea | Qué aporta | ¿Se modifica? |
|---|---|---|
| DL-023-01 | El registro y `npm run tasks` | No |
| DL-029-01 | Las skills `conventions`, `task`, `processes` y los cinco agentes | Sí — `task` y `processes` se extienden y `task/definition` se renombra (Decisión 5) |
| DL-029-02 | El registro por carpetas y el hook `registry.js` | Sí — el hook deriva los estados posteriores al PR (Decisión 6) |
| DL-029-03 | La idea de `planning` (`ideas`, `requirement`, `roadmap`), el `reviewer` y ocho dudas, en `01-idea.md` de la rama local `DL-029-03` (`77556e3`, sin push) | Se absorbe en esta tarea (Hueco 8) |

### Lo que el sistema ya resuelve

#### Tarea

- **Orquestador por fases.** `task/SKILL.md` lleva un folio por `analysis` y `scope` (opcionales), `implementation` y `use-cases`, con gates entre fases. Arranca cuando la tarea ya existe o la crea al vuelo en "Iniciar nueva tarea" (PREGUNTA 1) pidiendo la necesidad en la conversación.
- **Implementación con agentes.** `implementation` coordina `developer` → `tester` por incremento (máximo 3 rondas) y `documenter` al final; commitea cada incremento aprobado.
- **Casos de uso.** `use-cases` escribe `NN-use-cases.md` y `use-case-runner` lo ejecuta contra `npm run dev` con un `BACKEND_REPO` de pruebas.
- **Matiz:** la tabla de fases de `task/SKILL.md` y su último párrafo apuntan a `analisis/`, `alcance/`, `implementacion/` y `casos-uso/SKILL.md`, que no existen desde el renombrado a inglés de DL-029-02 (las carpetas son `analysis/`, `scope/`, `implementation/`, `use-cases/`).

#### Publicación del PR

- **`processes/submit-pr`.** Verifica rama, corre `node --test`, `types:check` y `build`, arma título `[DL-xxx-xx]`, base `release` y etiqueta, pide confirmación, hace push, abre el PR con `gh` y deja la tarea `en-revision`. Termina recordando que la prueba en `dev`, el merge a `release` y la publicación a `main` "siguen siendo del usuario".
- **Matiz:** su tabla de etiquetas usa el tipo `mejora`, que no es un `tipo` válido del registro, y deja sin etiqueta a `chore`, `hotfix` y `recovery`.

#### Ramas y versiones

- **`conventions/git/branches`.** Describe `main`, `release`, `dev` y el ciclo de una tarea en 9 pasos; el semver y el commit `[vX.Y.Z]` que pasa las tareas a `liberada`.
- **Matiz:** es una descripción, no un proceso: nadie ejecuta los pasos 7-9. El commit de `v0.3.0` (`efd32be`) y el de seguimiento previo (`d6e22df`) se hicieron directo en `release`, aunque la convención dice "Nadie directo". `dev` no recibe nada desde el 2026-11-03 y lleva 18 commits que no están en `release`.

#### Registro (`.tasks/`)

- **Estructura y validación.** Épica → objetivo → tarea en carpetas; `registry.js` bloquea ediciones con errores y `npm run tasks` compara commits contra `origin/main` y, con `--github`, estados contra PRs.

El flujo real de Carlos frente a lo que el registro refleja hoy:

| Paso del flujo real | Estado en `task.md` | Quién lo actualiza hoy | Qué pasa en la práctica |
|---|---|---|---|
| — (idea, prioridad) | `pendiente` | Nadie | Ninguna tarea está en `pendiente`: el estado existe pero no hay de dónde salga (Hueco 1) |
| 1. Rama desde `release` | `en-curso` | `task` al crear la tarea | Funciona |
| 2. Revisión compilando proyectos compatibles | `en-revision` | `submit-pr` al abrir el PR | El estado se pone, pero no hay revisión definida (Hueco 3) |
| 3. Integración a `release` | `en-release` | Nadie | DL-029-01/02 siguen `en-revision` con el PR #28 integrado; DL-027-01 y DL-028-01 se actualizaron desde otra rama (`bdfcbc5`, en DL-029-02) (Hueco 4) |
| 4. Versión en `main` | `liberada` + `version` + `cierre` | Commit `[vX.Y.Z]` directo en `release` | Sin proceso; el PR #25 (`release` → `main`) no tiene tarea (Hueco 5) |

---

## Qué se entrega

El detalle técnico, los incrementos y los criterios de aceptación están en `02-scope.md`.

### Tramo previo: captura, definición y priorización

- Una skill `planning` con tres fases (`ideas`, `requirement`, `roadmap`) que escribe en un backlog externo (Decisión 2).
- Un destino de backlog intercambiable, con Linear (equipo XMI) como supuesto y un destino manual que funciona sin integraciones (Decisión 2).

### Tarea

- `task` arranca desde un elemento priorizado del backlog y guarda su referencia en `task.md`; se conserva un atajo para trabajo chico (Decisión 7).
- Las rutas rotas de `task/SKILL.md` se corrigen y `task/definition` pasa a `task/registry` para no chocar con la fase de definición (Decisión 5).

### Tramo posterior: revisión, integración y versión

- Una skill `review` y un agente `reviewer` que revisan la tarea de forma independiente y compilan los proyectos compatibles configurados (Decisión 8).
- Un proceso `processes/integrate-release` y uno `processes/publish-version` (Decisión 9).

### Registro solo de trazabilidad

- `task.md` gana un campo de referencia al origen externo y pierde lo que es backlog o decisión abierta (Decisión 1, Decisión 4).
- Los estados posteriores al PR se derivan de git en lugar de editarse a mano (Decisión 6).

```mermaid
flowchart LR
    subgraph fuera["Backlog externo"]
        A[Captura] --> B[Definición] --> C[Priorización]
    end
    subgraph repo[".tasks/ + git"]
        D[Tarea] --> E[Revisión] --> F[Integración a release] --> G[Versión en main]
    end
    C -- "elemento listo" --> D
    G -. "estado del elemento" .-> fuera
```

### Fuera de esta tarea

- **Escribir las skills, procesos y agentes:** esta primera entrega es solo análisis y alcance; se implementan tras la aprobación de Carlos.
- **Crear el backlog en Linear o en otro destino** y migrar el contenido existente de `.tasks/` (notas y documentos con pendientes).
- **El repositorio de pruebas** que compile todo tipo de casos (posiblemente la propia documentación de doclink): objetivo futuro; encaja como un proyecto fijo de la matriz de la fase de revisión (Decisión 8).
- **Código de `src/` y `scripts/`.**

---

## Decisiones sobre el requerimiento

### Huecos encontrados

#### Hueco 1 — No hay de dónde salga una tarea

**Tipo:** Dependencia inexistente · **Aborda:** Comportamiento

**Qué encontramos:** `task` crea la tarea al vuelo (PREGUNTA 1, "Iniciar nueva tarea") con la necesidad que el usuario dicte en ese momento. No hay captura de ideas, ni partición en objetivo y tareas, ni prioridad. El único intento es la rama local `DL-029-03`, que propone una skill `planning` y un backlog en Drive o en el equipo de Carlos, y que guarda la propia idea dentro de `.tasks/` (`01-idea.md`).

**Por qué importa:** sin un lugar fuera del repositorio, las ideas terminan en `nota` de `task.md` o en documentos de la tarea, que es lo que Carlos quiere evitar.

**Resolución:** Decisión 2 · el destino concreto: **Pendiente** — decide: Carlos (Decisión abierta 1 de `02-scope.md`)

#### Hueco 2 — El registro guarda backlog y decisiones abiertas

**Tipo:** Incoherencia interna · **Aborda:** Técnico

**Qué encontramos:** además de la trazabilidad, `.tasks/` guarda pendientes y propuestas. Clasificación del contenido actual:

| Contenido | Ejemplo real | Es | Qué pasa |
|---|---|---|---|
| `id`, `tipo`, `titulo`, descripción | todas las tareas | Trazabilidad: qué cambió y para quién | Se conserva |
| `rama`, `pr`, `commits`, `inicio` | todas | Trazabilidad: enlace commit ↔ tarea | Se conserva (`commits` cambia de significado, Hueco 6) |
| `estado`, `version`, `cierre` | todas | Hechos de git que se copian a mano | Se derivan después del PR (Decisión 6) |
| `estado: pendiente` | ninguna hoy | Backlog | Sale: una tarea entra a `.tasks/` al arrancar (Decisión 4) |
| `relaciones` con `nota` técnica | DL-014-01 ("la expansión paralela de DL-007 saturaba la memoria"), DL-018-01 | Trazabilidad: por qué el código depende de otro cambio | Se conserva |
| `nota` histórica | DL-010-01 (force push que sacó el PR #9), DL-015-01 ("commit directo, sin rama ni PR") | Trazabilidad | Se conserva |
| `nota` con pendientes o propuestas | DL-025-01 ("Pendiente: 6 enlaces…, migrar 210 enlaces…, decidir si se pasa a estricto"), DL-003-01 ("…se puede eliminar"), DL-027-01 ("el build completo falla en el prerender…", "funciona como rama de mantenimiento") | Backlog | Sale al backlog; en el nodo queda solo la parte histórica |
| Documento que explica el cambio entregado | DL-012-01 `01-bug-links-analysis.md`, DL-011-01 `01-refactor-scripts.md`, DL-028-01 `01-baseline.md`, DL-029-02 `01-scope.md` | Trazabilidad: contexto inmediato del commit | Se conserva |
| Sección de pendientes o alternativas pospuestas en un documento | DL-025-01 `01-physical-links-evaluation.md` § Pendientes; plantilla de análisis: huecos "**Pendiente** — decide" y "**Se descartó:** … la idea que se pospone" | Backlog | Sale al backlog; el documento remite al elemento |
| Documento de idea y dudas | `01-idea.md` de DL-029-03 (rama local) | Idea y backlog | No entra a `.tasks/` |

**Por qué importa:** si nada cambia en las skills, cada análisis nuevo seguirá dejando pendientes dentro del registro.

**Resolución:** Decisión 1, Decisión 4

#### Hueco 3 — La revisión no existe como paso

**Tipo:** Solución que no cubre la necesidad · **Aborda:** Comportamiento

**Qué encontramos:** la verificación vive dentro de `implementation` (el `tester` lo corre quien la escribió) y en el paso 4 de `submit-pr` (una sola corrida de `build`). Nadie compila la rama contra "cualquier proyecto compatible con doclink" (Carlos usa al menos `revisiones` y el backend por defecto), no hay veredicto independiente ni lugar donde quede. `branches` propone probar en `dev`, que no se usa desde noviembre.

**Por qué importa:** el paso 2 del flujo real es el más largo y el que decide si algo entra a `release`; hoy depende de la memoria de Carlos.

**Resolución:** Decisión 8 · el papel de `dev`: **Pendiente** — decide: Carlos (Decisión abierta 4)

#### Hueco 4 — Nadie registra la integración a `release`

**Tipo:** Caminos alternos de entrada · **Aborda:** Técnico

**Qué encontramos:** el merge del PR ocurre en GitHub y nada actualiza `task.md`. Para hacerlo habría que commitear en `release` (prohibido) o en otra rama de tarea, como pasó con DL-027-01 y DL-028-01 (actualizadas en `bdfcbc5`, commit de DL-029-02). `npm run tasks -- --github` hoy lo detecta: "DL-029-01: el PR #28 está integrado en release, se esperaba estado en-release o liberada".

**Por qué importa:** el registro siempre llega tarde, y la corrección contamina la rama de otra tarea.

**Resolución:** Decisión 6

#### Hueco 5 — Publicar una versión no tiene proceso

**Tipo:** Dependencia inexistente · **Aborda:** Comportamiento

**Qué encontramos:** `v0.3.0` se hizo con un commit de seguimiento y uno `[v0.3.0]` directo en `release` (`d6e22df`, `efd32be`, que cambian `package.json` y el grafo), un PR `release` → `main` titulado "v0.3.0" (#25, merge commit `dc810d7`) y el tag en ese merge commit. Nada decide qué entra, qué número sube ni cómo se avisa al backlog. `--github` avisa "PR #25 (merged) no tiene tarea".

**Por qué importa:** cada versión se arma de memoria y rompe la regla de no commitear en `release`.

**Resolución:** Decisión 9 · cómo entra el commit de versión: **Pendiente** — decide: Carlos (Decisión abierta 5)

#### Hueco 6 — `commits` apunta a hashes que no llegan a `main`

**Tipo:** Incoherencia interna · **Aborda:** Técnico

**Qué encontramos:** `definition/SKILL.md` pide registrar los hashes "tal como quedaron en `dev`", pero `release` recibe los PR por squash, que crea otro commit. DL-017-01, DL-018-01 y DL-019-01 registran los commits de su rama (`2e63ba9`, `bf25717`, `3f2f99a`, que solo existen en `dev` y en ramas `feat/`/`fix/`), mientras sus squash (`a673e27` #15, `2952e95` #16, `fa75b69` #19) sí están en `origin/main`: el aviso de `npm run tasks` es un falso positivo de trazabilidad, el cambio sí se liberó. Las tareas de `v0.3.0` desde DL-020 registraron el squash y no avisan. DL-027-01, DL-028-01 y DL-029-01/02 registran commits de rama y avisarán igual al liberarse. Además, esos hashes dependen de que la rama siga existiendo: si se borra, `npm run tasks` da error "el commit no existe".

**Por qué importa:** es justo el enlace commit → tarea que Carlos quiere que sea inmediato.

**Resolución:** Decisión 6

#### Hueco 7 — Las skills no pueden depender de Capy

**Tipo:** Entorno y configuración · **Aborda:** Técnico

**Qué encontramos:** Claude Code en la terminal de Carlos usa las mismas skills. Las herramientas de Capy (PRs con `tools.pr.create`, drive, threads del Captain) no existen ahí; `gh`, `git`, `npm` y el MCP de Linear sí (según el Captain, el MCP de Linear está conectado en ambos lados).

**Por qué importa:** una skill que nombre una herramienta de Capy no corre en la terminal.

**Resolución:** Decisión 3

#### Hueco 8 — DL-029-03 propone lo mismo en una rama local

**Tipo:** Incoherencia interna · **Aborda:** Comportamiento

**Qué encontramos:** la rama local `DL-029-03` (worktree de un thread anterior, sin push) registra una tarea en curso con la skill `planning`, un agente `reviewer` dentro del ciclo de `implementation`, la fase `documentation` y la eliminación de `use-cases`, más ocho dudas. Se cruza con esta tarea en `planning`, el backlog y el `reviewer`.

**Por qué importa:** dos tareas en curso con el mismo diseño terminan en dos versiones de las mismas skills.

**Resolución:** Decisión 10 · confirmar: **Pendiente** — decide: Carlos (Decisión abierta 2)

### Decisiones

#### Decisión 1 — `.tasks/` es solo trazabilidad

**Desviación:** Alta · **Aborda:** Técnico · **Resuelve:** Hueco 2

**Requerimiento:** "`.tasks/` es solo trazabilidad… NO debe guardar decisiones, backlog, ideas ni propuestas" (Carlos).

Una tarea guarda qué cambió, para quién, por qué el código quedó así y cómo llegar de un commit a ella. Se quedan los documentos que explican el cambio entregado (análisis con sus huecos ya cerrados, alcance con su seguimiento, casos de uso, líneas base); salen las dudas abiertas, los pendientes, las alternativas pospuestas y las ideas, que van al backlog con una referencia de ida y vuelta.

**Por qué:** las decisiones ya tomadas que explican el código son su contexto inmediato; las que siguen abiertas son planeación.

**Se descartó:** sacar también los análisis completos al backlog; un agente que ve un commit perdería el porqué. Queda como Decisión abierta 6.

#### Decisión 2 — El backlog vive fuera del repositorio, con destino intercambiable

**Desviación:** Alta · **Aborda:** Comportamiento · **Resuelve:** Hueco 1

**Requerimiento:** "El backlog, las ideas y las propuestas viven fuera del repo" (Carlos); destino supuesto: Linear, equipo XMICT (key XMI).

Las fases de captura, definición y priorización escriben en un destino descrito en un solo archivo de la skill `planning`. El primer destino es Linear; hay un destino manual que entrega el texto en la conversación cuando no hay integración. Cambiar de destino es cambiar ese archivo, no las fases.

**Por qué:** el destino real aún no está confirmado y el marco no puede depender de él.

#### Decisión 3 — Capy es una capa opcional encima del marco

**Desviación:** Media · **Aborda:** Técnico · **Resuelve:** Hueco 7

Las skills, procesos y agentes del repositorio solo usan `git`, `gh`, `npm`, `node` y el destino de backlog. Lo que hace un thread del Captain (repartir fases a hilos, abrir PRs con sus herramientas, dejar reportes en el drive) va en el drive del Captain y llama a las mismas skills.

**Por qué:** el marco tiene que correr igual en la terminal de Carlos.

#### Decisión 4 — Una tarea entra a `.tasks/` cuando arranca

**Desviación:** Media · **Aborda:** Comportamiento · **Resuelve:** Hueco 2

El estado `pendiente` deja de usarse para tareas nuevas: lo pendiente es un elemento del backlog. El folio `DL-xxx-xx` se asigna al crear la rama y `task.md` guarda la referencia al elemento de origen. `descartada` se reserva para trabajo que llegó a tener rama o commits (como DL-010-01); una idea descartada se queda en el backlog.

**Por qué:** si el registro guarda tareas futuras, vuelve a ser backlog.

#### Decisión 5 — `task/definition` pasa a `task/registry`

**Desviación:** Baja · **Aborda:** Técnico · **Resuelve:** Sin hueco previo — el nombre choca con la fase nueva de definición

El formato del registro deja de llamarse "definition" y se corrigen las rutas rotas de `task/SKILL.md`.

**Por qué:** "definición" pasa a ser una fase del marco; dos cosas con el mismo nombre confunden a quien sigue las skills.

#### Decisión 6 — Los estados posteriores al PR se derivan de git

**Desviación:** Media · **Aborda:** Técnico · **Resuelve:** Hueco 4, Hueco 6

`task.md` guarda lo que se conoce dentro de su rama (folio, `rama`, `pr`, `inicio`, `relaciones`). `npm run tasks` encuentra el commit de integración en `origin/release` por el número de PR (todo PR integrado a `release` desde el #10 deja `(#N)` o "Merge pull request #N" en el título) y de ahí deriva `en-release`, `liberada` (si está en `origin/main`), `version` (el primer tag que lo contiene) y `cierre` (la fecha del commit). `commits` pasa a ser opcional y solo hace falta sin PR (DL-015-01). Un `estado: descartada` escrito a mano prevalece.

**Por qué:** elimina los commits de seguimiento en `release`, las actualizaciones desde ramas ajenas y los falsos avisos de DL-017/018/019 sin tocar sus nodos.

**Se descartó:** seguir editando el estado a mano con un proceso que lo recuerde; sigue necesitando un commit en `release` después de cada merge.

#### Decisión 7 — Se conserva un atajo para trabajo chico

**Desviación:** Baja · **Aborda:** Comportamiento · **Resuelve:** Sin hueco previo — duda 6 de DL-029-03

Una corrección puntual puede arrancar en `task` sin elemento de backlog; la referencia de origen es opcional.

**Por qué:** obligar a pasar por el backlog un fix de una línea frena más de lo que ordena.

#### Decisión 8 — La revisión es una fase propia, independiente de quien implementó

**Desviación:** Media · **Aborda:** Comportamiento · **Resuelve:** Hueco 3

Con el PR abierto, una sesión distinta revisa el diff contra las convenciones y el alcance y compila la rama contra cada proyecto compatible configurado en el equipo (`.env.local`). El veredicto queda como comentario en el PR (`gh`) y Carlos aprueba. El repositorio de pruebas futuro se suma a esa matriz como proyecto fijo.

**Por qué:** es el paso 2 del flujo real, puede tardar y no debe depender de quien escribió el código.

#### Decisión 9 — Integrar a `release` y publicar una versión son procesos

**Desviación:** Media · **Aborda:** Comportamiento · **Resuelve:** Hueco 4, Hueco 5

`integrate-release` verifica la aprobación, prepara el squash con el título `[DL-xxx-xx]` y sincroniza el backlog; el merge lo hace o confirma Carlos. `publish-version` lista lo que está en `release` y no en `main`, propone el semver y las notas, sube `package.json`, abre el PR `release` → `main` y pone el tag tras el merge, con confirmación en cada efecto.

**Por qué:** los pasos 3 y 4 del flujo real hoy no tienen dueño ni formato.

#### Decisión 10 — DL-030 absorbe la propuesta de DL-029-03

**Desviación:** Baja · **Aborda:** Comportamiento · **Resuelve:** Hueco 8

`planning` conserva los nombres que Carlos acordó en DL-029-03 (`ideas`, `requirement`, `roadmap` = captura, definición, priorización). Sus decisiones sobre el interior de `task` (`reviewer` en el ciclo, fase `documentation`, retiro de `use-cases`) se toman como insumo del incremento de revisión. Su `01-idea.md` se vuelve el primer elemento del backlog en vez de entrar a `.tasks/`.

**Por qué:** es el mismo diseño; mantener dos tareas abiertas duplicaría las skills. Requiere confirmación de Carlos (Decisión abierta 2).
