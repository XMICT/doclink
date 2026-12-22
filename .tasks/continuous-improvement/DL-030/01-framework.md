# DL-030 — Marco de trabajo de punta a punta

> **Ajuste posterior (incremento 5 de DL-030-01):** el registro ya no guarda estados ni se valida con comandos; es un entregable por tarea (ver `.claude/skills/task/definition`). Lo que aquí describe estados derivados de git, `origen` o `npm run tasks` queda sin efecto y se revisa al arrancar DL-030-02.

El marco que lleva cualquier trabajo de doclink desde que nace una idea hasta que se publica en una versión. Es híbrido: el backlog vive fuera del repositorio (Linear, equipo XMI) y `.tasks/` solo guarda trazabilidad. Todo corre con `git`, `gh`, `npm`, `node` y el destino de backlog desde Claude Code en la terminal de Carlos; un thread del Captain es una capa opcional que llama a las mismas skills.

El contexto (qué cubren hoy las skills, los huecos, qué contenido de `.tasks/` es trazabilidad) está en `DL-030-01/01-analysis.md`. El diseño completo de las siete fases de implementación está en `DL-030-01/02-scope.md` del commit `1314a18` (`git show 1314a18:.tasks/continuous-improvement/DL-030/DL-030-01/02-scope.md`); aquí se resume por tarea.

## Las siete fases

| # | Fase | Entrada | Salida | Quién | Registro | Tarea |
|---|------|---------|--------|-------|----------|-------|
| 1 | Captura | Una idea, un dolor, un aviso, un pendiente de otra fase | Elemento **Idea** | Cualquiera; Claude lo redacta | Backlog | DL-030-01 |
| 2 | Definición | Una idea | Elemento **Requerimiento**: necesidad, criterio de "listo", qué no incluye, tareas candidatas con dependencias | Carlos con Claude | Backlog | DL-030-01 |
| 3 | Priorización | Requerimientos | Orden y prioridad; elementos **Listos** | Carlos decide; Claude propone | Backlog | DL-030-01 |
| 4 | Tarea | Un elemento Listo (o un fix chico sin elemento) | Rama `DL-xxx-xx` desde `origin/release`, commits y PR a `release` | Claude (local o thread del crew); Carlos aprueba el alcance | `.tasks/` (`task.md` con `origen`); backlog: En curso | DL-030-02 (+ cambios a `task` de DL-030-01) |
| 5 | Revisión | PR abierto | Veredicto con evidencia: pruebas, `types:check`, `build` contra los proyectos compatibles, revisión del diff | Una sesión distinta de la que implementó; Carlos aprueba | Por definir (Decisión 7); backlog: En revisión | DL-030-02 |
| 6 | Integración a `release` | PR aprobado y al día | Commit de integración `[DL-xxx-xx] … (#N)` | Por definir (Decisión 8) | git; `.tasks/` deriva `en-release`; backlog: En release | DL-030-02 |
| 7 | Versión en `main` | Tareas en `release` que Carlos decide publicar | `package.json`, PR `release` → `main`, tag `vX.Y.Z` | Carlos decide corte y número; Claude prepara | git (tag); `.tasks/` deriva `liberada` y `version`; backlog: Liberada | DL-030-02 |

## Tareas y dependencias

| Tarea | Qué entrega | Fases del diseño (`1314a18`) |
|-------|-------------|------------------------------|
| DL-030-01 | Skill `planning`, estructura del backlog en Linear, siembra del backlog y el recorte de las skills de `task` a lo mínimo para definir una tarea, que define Carlos | Fase 2 |
| DL-030-02 | Registro solo de trazabilidad, tarea enlazada al backlog, revisión, integración a `release` y versión | Fases 1, 3, 4, 5 y 6 |
| DL-030-03 | Convenciones y `CLAUDE.md` describen el marco; retiro de `dev` | Fase 7 |

```mermaid
flowchart LR
    t1["DL-030-01 · planning"] --> f3["DL-030-02 · Fase 3 (task ↔ backlog)"]
    subgraph t2["DL-030-02"]
        f1["Fase 1 · registro"]
        f3
        f4["Fase 4 · revisión"]
        f5["Fase 5 · integración"]
        f6["Fase 6 · versión"]
    end
    t1 --> t3["DL-030-03 · documentación y dev"]
    t2 --> t3
```

- **Solo la Fase 3 de DL-030-02 espera a DL-030-01**, porque la tarea lee el elemento del backlog que crea `planning`. Las fases 1, 4, 5 y 6 pueden avanzar en paralelo.
- **DL-030-03 cierra al final**, cuando lo que documenta ya existe.

## Decisiones

**Tomadas:**

1. **El backlog vive en Linear, equipo XMI.** El destino es intercambiable (`linear` o `manual`). La versión sale de los tags de git, no de un milestone de Linear.
2. **DL-030 absorbe DL-029-03.** Su rama local no se toca; la descarta Carlos. Su `01-idea.md` siembra el backlog.

**Abiertas** (las decide Carlos dentro de la tarea indicada):

| # | Decisión | Opciones | Recomendación | Tarea |
|---|----------|----------|---------------|-------|
| 3 | Cuándo nace el folio | Al arrancar la tarea · reservado en `roadmap` | Al arrancar, con `npm run tasks -- --siguiente` mirando las ramas remotas | DL-030-02 |
| 4 | Papel de `dev` | Retirarla · mantenerla para probar tareas juntas | Retirarla: sin uso desde el 2026-11-03 | DL-030-03 |
| 5 | Cómo entra el commit de versión | Rama `vX.Y.Z` con PR a `release` · directo en `release` como en `v0.3.0` | Rama y PR | DL-030-02 |
| 6 | Qué documentos de análisis se quedan en `.tasks/` | Los que explican el cambio entregado · ninguno | Los que explican el cambio | DL-030-02 |
| 7 | Revisión: obligatoria y dónde queda el veredicto | Comentario en el PR · `NN-review.md` en `.tasks/` | Obligatoria, comentario en el PR | DL-030-02 |
| 8 | Quién ejecuta el merge a `release` | Carlos en GitHub · Claude con `gh pr merge --squash` tras confirmación | Carlos | DL-030-02 |

## Diseño por tarea

### DL-030-01 — Captura, definición y priorización

- Skill `planning` (`ideas`, `requirement`, `roadmap`) con destinos `linear` y `manual`; nunca escribe en `.tasks/` ni asigna folios.
- Estructura del backlog en Linear y siembra con los pendientes de hoy. Alcance en `DL-030-01/02-scope.md`.
- Skills de `task`: Carlos las reduce a lo mínimo para definir una tarea. Esto condiciona la Fase 3 de DL-030-02 (arranque de la tarea desde el backlog).

### DL-030-02 — De la tarea a la versión

- **Registro (Fase 1):** `task.md` gana `origen` (clave del backlog); `npm run tasks` deriva `en-revision`, `en-release`, `liberada`, `version` y `cierre` del commit de integración por número de PR, sin commits de seguimiento en `release` y sin los avisos falsos de DL-017/018/019; `--siguiente` calcula el folio entre ramas; `task/definition` pasa a `task/registry`; la plantilla de análisis manda lo pendiente al backlog.
- **Tarea (Fase 3):** "Iniciar nueva tarea" parte de un elemento Listo y guarda `origen`; atajo para trabajo chico; se corrigen las rutas rotas de `task/SKILL.md`; `submit-pr` cita el origen y corrige su tabla de etiquetas.
- **Revisión (Fase 4):** skill `review` y agente `reviewer`; compila la rama contra cada proyecto de `DOCLINK_REVIEW_BACKENDS` (variable nueva en `.env.template`), corre pruebas y `types:check` y revisa el diff contra las convenciones y el alcance.
- **Integración (Fase 5):** proceso `processes/integrate-release`: verifica veredicto, checks y que el PR esté al día, propone el título del squash y, tras el merge, confirma con `npm run tasks` y mueve el elemento del backlog.
- **Versión (Fase 6):** proceso `processes/publish-version`: lista lo que está en `release` y no en `main`, propone el semver y las notas, sube `package.json`, abre el PR a `main` y pone el tag, con confirmación en cada efecto.

### DL-030-03 — Documentación del marco

- `CLAUDE.md` y `conventions/git` (`branches`, `commits`) describen las siete fases, el commit de integración y el de versión; ninguna skill pide editar a mano los estados posteriores al PR.
- Retiro de `dev` de las convenciones si así se decide (Decisión 4).

## Fuera de alcance

- **Repositorio de pruebas** que compile todo tipo de casos (quizá la propia documentación de doclink): objetivo futuro; entra como proyecto fijo de la matriz de revisión (fase 5).
- **Migración del contenido actual de `.tasks/`:** las notas con pendientes y los valores que se vuelven derivados se quedan como están; DL-030-01 solo los copia al backlog.
- **Capa opcional de Capy:** una skill en el drive del Captain que reparte las fases entre threads; no vive en el repositorio.
