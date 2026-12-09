---
name: task
description: Gestiona el flujo completo de una tarea de desarrollo de doclink (folio DL-xxx-xx) por fases con dependencia entre ellas — analysis (opcional), scope (opcional), implementation, use-cases. Invocar cuando el usuario mencione trabajar sobre un folio de tarea (DL-xxx-xx) o escriba /task, con o sin argumentos.
---

# task — Orquestador del flujo de tareas

Gestiona tareas de desarrollo a través de hasta 4 fases (`analysis` y `scope` son opcionales), cada una con su propio archivo de instrucciones dentro de esta misma carpeta. El **requerimiento** de la tarea es su `task.md` en `.tasks/` (`titulo` y la descripción debajo de los metadatos); no hay un documento de requerimiento aparte.

| # | Fase | Archivo de instrucciones | Produce |
|---|---|---|---|
| 0 | `requirement` | — (`task.md`) | la carpeta de la tarea `DL-xxx-xx` con su `task.md` |
| 1 | `analysis` *(opcional)* | `analisis/SKILL.md` | `NN-analysis.md` en la carpeta de la tarea |
| 2 | `scope` *(opcional)* | `alcance/SKILL.md` | `NN-scope.md` en la carpeta de la tarea |
| 3 | `implementation` | `implementacion/SKILL.md` | código y pruebas, coordinando a los agentes `developer` y `tester`; un commit por incremento aprobado; el seguimiento (`estado`, `commits`) queda en `task.md`. Al terminar documenta con el agente `documenter`, en un commit aparte |
| 4 | `use-cases` | `casos-uso/SKILL.md` | `NN-use-cases.md` en la carpeta de la tarea, ejecutable con el agente `use-case-runner` |

Los archivos de instrucciones **no son skills independientes** — no se invocan con la herramienta Skill. Se leen directamente con Read cuando este dispatcher determina la fase a ejecutar. Los nombres de fase de la tabla son también los valores válidos de `$ARGUMENTS`.

---

## Área de trabajo

El registro de las tareas vive en `.tasks/`, una carpeta **versionada** con la estructura épica → objetivo → tarea. El formato, los folios y las reglas de validación están en [`definicion/SKILL.md`](definition/SKILL.md): léelo con Read antes de crear o editar un nodo.

| Dónde | Qué guarda |
|---|---|
| `.tasks/<epica>/epic.md` | La épica (categoría), en una carpeta con nombre en kebab-case |
| `.tasks/<epica>/DL-xxx/objective.md` | El objetivo: lo que se quiere lograr |
| `.tasks/<epica>/DL-xxx/DL-xxx-xx/task.md` | La tarea: su requerimiento, `estado`, `rama`, `pr` y `commits` |
| `…/DL-xxx-xx/NN-<documento>.md` | Los documentos de la tarea (`analysis`, `scope`, `use-cases`…), numerados por orden de creación |

La pertenencia (tarea → objetivo → épica) la dan las carpetas. Para ubicar la carpeta de una tarea: `ls -d .tasks/*/*/DL-xxx-xx`.

**Si `.tasks/` no existe en esta copia del repositorio**, omite todos los pasos de registro (crear o actualizar nodos, guardar documentos, `npm run tasks`). Los documentos de las fases se entregan en la conversación (o en el archivo que el usuario indique) y el seguimiento se informa al usuario. Avísalo una sola vez al empezar.

### Registrar o actualizar un nodo

Cada vez que edites un nodo del registro:

1. Edita solo los archivos de tu tarea.
2. Ejecuta `npm run tasks` y no des la edición por terminada mientras reporte **errores**.
3. Los **avisos** se los mencionas al usuario; no los corrijas sin preguntar.

---

## PASO 1 — Resolver contexto y argumentos

El **contexto de tarea activa** (el folio `DL-xxx-xx`) vive en la memoria de la conversación — no hay archivo de estado. Si la sesión es nueva o nunca se fijó, no hay contexto. Como pista, la rama actual se llama igual que el folio (`git rev-parse --abbrev-ref HEAD`): si es `DL-xxx-xx`, propónlo como tarea activa.

Analiza `$ARGUMENTS` y clasifícalo:

- **Vacío** → si no hay contexto activo, ve a **PREGUNTA 1**. Si ya hay contexto, ve a **PREGUNTA 2**.
- **Un folio de tarea válido** (patrón `DL-xxx-xx`; existe en `.tasks/` o el usuario indica que es nuevo) y nada más → fija ese folio como contexto activo. Inmediatamente después, ve a **PREGUNTA 2**.
- **El nombre de una épica o un folio de objetivo** (`continuous-improvement` o `DL-xxx`) → no es una tarea: lista las tareas que contiene (las carpetas dentro de la suya) y pide elegir una o iniciar una nueva dentro de ella.
- **Una fase conocida** (`analysis`, `scope`, `implementation`, `use-cases`) y nada más:
  - Si hay contexto activo → ejecuta esa fase directamente sobre la tarea activa (lee el archivo correspondiente de la tabla y sigue sus instrucciones).
  - Si no hay contexto → ve a **PREGUNTA 1** primero; al resolverse, ejecuta la fase originalmente pedida (sin pasar por PREGUNTA 2).
- **Fase + folio combinados** (ej. `alcance DL-029-02`, atajo avanzado) → fija el contexto a ese folio y ejecuta la fase directamente, sin preguntas.
- **Cualquier otra cosa** (texto libre) → trátalo como una instrucción personalizada del usuario para la tarea activa (si existe contexto) o pide primero con qué tarea se relaciona.

---

## PREGUNTA 1 — "¿Con qué tarea trabajaremos?"

Se dispara solo si no hay contexto activo. Construir dinámicamente con `AskUserQuestion`:

1. Ejecuta `npm run tasks -- --json` y ofrece como máximo 3 tareas no liberadas ni descartadas, las de `inicio` más reciente. Por cada una arma una opción con el folio, su `titulo` y su `estado` (ej. "DL-029-01 · Claude aplica las reglas… — en-curso"). Cualquier otra tarea se indica escribiendo su folio en "Other".
2. Agrega una opción fija: **"Iniciar nueva tarea"**.

**Al seleccionar una tarea existente (o escribir su folio):**
Fija el contexto a ese folio. Continúa con **PREGUNTA 2**.

**Al seleccionar "Iniciar nueva tarea":**
1. Pide la necesidad: qué debe poder hacer el usuario (o el equipo) que hoy no puede. Esa es la base del `titulo` y de la descripción de la tarea.
2. Define dónde va. Si el trabajo pertenece a un objetivo que ya existe, la tarea es el siguiente `DL-xxx-xx` libre **dentro de ese objetivo**. Si es un objetivo nuevo, toma el siguiente `DL-xxx` libre de **todo** el registro y crea su primera tarea `DL-xxx-01`. **Nunca reutilices un folio**, ni siquiera el de una tarea descartada.
3. Crea los nodos según [`definicion/SKILL.md`](definition/SKILL.md): el `objective.md` si es nuevo y el `task.md` con:
   - `titulo`: escenario desde la perspectiva del usuario, como el título de un commit (ver `conventions/git/commits`).
   - La descripción debajo de los metadatos: una o dos oraciones con el problema que se resuelve o lo que se agrega.
   - `tipo` (`feat`, `fix`, `refact`, `hotfix`, `chore` o `recovery`), `estado: en-curso` e `inicio` con la fecha del día.
4. La épica es la carpeta donde queda el objetivo. **Si ninguna épica encaja, propón al usuario una nueva (nombre en kebab-case como `continuous-improvement`, título y descripción) y espera su visto bueno antes de crearla.**
5. Declara en `relaciones` (`depende-de`, `corrige`, `reemplaza` o `relacionada`) solo las que sean reales y verificables. No inventes relaciones.
6. Crea la rama con `git switch -c DL-xxx-xx origin/release` (previo `git fetch origin`), siguiendo `conventions/git/branches`, y anota `rama: DL-xxx-xx` en el nodo. Si el usuario ya está en esa rama, no la recrees.
7. Ejecuta `npm run tasks` (ver *Registrar o actualizar un nodo*) y fija el contexto a ese folio.
8. Continúa con **PREGUNTA 2**.

---

## PREGUNTA 2 — "¿Qué quieres hacer?"

Se dispara solo si ya hay contexto activo (recién fijado o ya existente en la conversación). Antes de preguntar, evalúa el estado real de la tarea:

- ¿Su `task.md` tiene `titulo` y descripción claros? ¿Qué `estado` tiene? ¿Existen en su carpeta `NN-analysis.md`, `NN-scope.md` o `NN-use-cases.md`? ¿Cuántos `commits` tiene registrados y hay trabajo sin commitear en la rama?

Con `AskUserQuestion`, ofrece como máximo 4 opciones explícitas — la herramienta añade automáticamente una quinta opción libre ("Other"), que cubre cualquier instrucción personalizada del usuario en ese momento. No fuerces todas las fases: prioriza la que corresponde a continuación (p. ej. si el análisis existe y tiene pendientes, ofrece continuarlo, no `implementation`). Ni `analysis` ni `scope` son pasos obligatorios: se ofrecen como alternativa, y una tarea pequeña puede ir directo a `implementation`.

---

## Ejecutar una fase

Una vez resuelta la fase y el folio: lee con Read el archivo correspondiente de la tabla (`analisis/SKILL.md`, `alcance/SKILL.md`, etc.) y sigue sus instrucciones al pie de la letra, incluyendo su gate de precondición. Si el gate falla, detente ahí y no ejecutes la fase — informa al usuario qué falta resolver y dónde (en `task.md` o en qué documento de la carpeta de la tarea).

Al terminar una fase que produjo un documento, guárdalo en la carpeta de la tarea con el siguiente número libre (`01-`, `02-`…: el número es el orden de creación, no el de la fase) y ejecuta `npm run tasks`.
