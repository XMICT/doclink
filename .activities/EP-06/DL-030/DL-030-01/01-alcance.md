# DL-030-01 — Alcance

## Introducción

El registro de actividades de doclink pasa de un grafo global (`grafo.json`, un `schema.json` y una carpeta `docs/`) a la misma estructura que usa el repositorio de actividades: **épica → objetivo → actividad**, una carpeta por nivel y un nodo por carpeta. Con eso cada rama toca solo la carpeta de su actividad y se acaban los conflictos sobre el grafo único (y sobre su campo global `actualizado`), que era el motivo del cambio. El script deja de leer un JSON y pasa a recorrer las carpetas, armar el grafo en memoria y validarlo.

Además, lo que no es registro (el script, su prueba y la explicación del formato) sale de `.activities/` y pasa a la skill `activity`, y `.activities/` vuelve a versionarse para que el registro esté disponible desde el repositorio. Este documento es la fuente para implementar; el contexto del plan está en el nodo `DL-030` y en la conversación que lo originó.

| Fase | Qué entrega | Depende de |
|------|-------------|------------|
| 1 | El script valida y resume un registro en carpetas, con pruebas, y vive en la skill | — |
| 2 | Las 29 actividades y 5 épicas existentes están migradas a la estructura nueva sin perder información | Fase 1 |
| 3 | Skills, agentes y `CLAUDE.md` describen y usan la estructura nueva (folios, rutas, rama y commit) | Fases 1 y 2 |

## Decisiones acordadas

| Tema | Decisión |
|------|----------|
| Folios | `DL-xxx-xx`: proyecto, objetivo (3 dígitos, global) y actividad (2 dígitos, dentro de su objetivo). Las épicas siguen siendo `EP-xx` |
| Carpetas | Se nombran **solo con el folio** (`EP-06/`, `DL-030/`, `DL-030-01/`), sin título |
| Nodos | Un `.md` por nivel con los metadatos en YAML y el requerimiento debajo: `epica.md`, `objetivo.md`, `actividad.md` |
| Documentos | Numerados por orden de creación (`01-alcance.md`, `02-casos-uso.md`…); solo los nodos no se numeran |
| Pertenencia | La dan las carpetas; la arista `parte-de` desaparece. El resto de relaciones viven en el nodo de origen |
| Estado | La actividad lo guarda; el objetivo y la épica lo **derivan** de sus actividades |
| Fecha global | El campo `actualizado` desaparece (era la principal fuente de conflictos) |
| Migración | Cada `DL-0xx` existente se convierte en el objetivo `DL-0xx` con una sola actividad `DL-0xx-01`, que conserva `rama`, `pr` y `commits` |
| Herramientas | `index.js`, su prueba y la explicación del formato pasan a `.claude/skills/activity/registro/`; `.activities/` solo guarda nodos y documentos |
| Publicación | `.activities/` se versiona completo |
| Rama y commit | La rama y el título del commit llevan el folio de la actividad (`DL-030-01`) |

## Punto de partida: lo que el código hace hoy

Verificado el 2026-12-01 sobre la rama `DL-030-01` (parte de `DL-029`).

| Pieza | Comportamiento actual | Consecuencia para esta actividad |
|-------|----------------------|----------------------------------|
| `.activities/grafo.json` | 34 nodos (5 épicas, 29 actividades) y 42 aristas (27 `parte-de`); un campo global `actualizado` | Fase 2 lo migra y lo retira |
| `.activities/index.js` | Valida el JSON contra `schema.json`, revisa git y GitHub, y muestra el resumen por épica | Fase 1 conserva las revisiones de git y GitHub y cambia la fuente de datos |
| `.activities/schema.json`, `README.md` | Definen y explican el formato del grafo | Fase 1: la explicación pasa a `registro/SKILL.md` y la validación al código |
| `.activities/docs/` | 4 análisis enlazados desde el campo `docs` de 4 nodos | Fase 2 los mueve a su actividad y los numera |
| `.gitignore` | Ignora `.activities/` desde DL-027 | Fase 1 lo quita |
| `package.json` | `actividades` → `node .activities/index.js` | Fase 1 lo apunta a la skill |
| Skills, agentes y `CLAUDE.md` | 17 archivos citan `.activities/grafo.json`, `docs/DL-xxx-<fase>.md`, la regla de no commitear `.activities/` y el folio `DL-xxx` | Fase 3 |

## Arquitectura

### Módulos afectados

| Módulo o carpeta | Tipo | Acción | Fase |
|--------|------|--------|------|
| `.claude/skills/activity/registro/` | Nuevo | Script, librería, pruebas y explicación del formato | 1 |
| `.activities/` | Existente | Pasa de grafo global a árbol de carpetas | 2 |
| `package.json`, `.gitignore` | Existente | Script y regla de ignorado | 1 |
| `.claude/skills/activity/**`, `.claude/skills/convenciones/git/**`, `.claude/skills/procesos/**` | Existente | Rutas, folios y reglas del registro | 3 |
| `.claude/agents/*.md`, `CLAUDE.md` | Existente | Referencias al registro | 3 |

### Estructura de alto nivel

```
.activities/                              (reestructurado, fase 2)
└── EP-xx/
    ├── epica.md
    └── DL-xxx/
        ├── objetivo.md
        └── DL-xxx-xx/
            ├── actividad.md
            └── NN-<documento>.md

.claude/skills/activity/registro/         (nuevo, fase 1)
├── SKILL.md                              formato del registro y cómo editarlo
├── index.js                              CLI: validación, resumen, --todas, --github, --json
├── registro.js                           carga del árbol, validación y grafo (sin git)
└── registro.test.mjs                     pruebas
```

### Contenido y formatos afectados

| Formato, contenido o variable | Cambio | Fase |
|-------------------------------|--------|------|
| Formato del nodo | De objeto JSON en `grafo.json` a `.md` con frontmatter YAML; se retiran `docs` y `actualizado`; las aristas pasan a `relaciones` en el nodo | 1 |
| Folios | `DL-xxx` pasa a identificar un objetivo; las actividades son `DL-xxx-xx` | 1, 2 |
| Rama y título de commit | Del folio `DL-xxx` al folio de la actividad `DL-xxx-xx` | 3 |
| No cambia | Ningún formato del backend ni el entorno de doclink | — |

---

## Fase 1 — Script y formato del registro

**Entrega:** `npm run actividades` valida y resume un registro organizado en carpetas, con pruebas, y el script vive en la skill.
**Depende de:** —
**Estado:** Completada
**Commit:** 51a3b3a

### Resultado esperado

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | Un nodo se escribe y se lee igual; fechas y hashes numéricos no se convierten | Lectura de nodos | `node --test .claude/skills/activity/registro/registro.test.mjs` |
| 2 | El árbol se carga con la jerarquía que dan las carpetas | Carga | ídem |
| 3 | Carpeta que no es folio, `id` distinto de la carpeta, folio duplicado, actividad fuera de su objetivo y nodo sin archivo son errores | Validación | ídem |
| 4 | Campos obligatorios, desconocidos y con formato inválido, descripción vacía, relaciones a nodos inexistentes o repetidas son errores | Validación | ídem |
| 5 | Documentos sin número y archivos sueltos son avisos, no errores | Validación | ídem |
| 6 | El estado de objetivos y épicas se deriva de sus actividades | Estado derivado | ídem |
| 7 | El grafo consolidado deriva `parte-de` de las carpetas y suma las relaciones | Grafo | ídem |
| 8 | `npm run actividades` ejecuta el script de la skill y termina en código 1 solo con errores | CLI | `npm run actividades` sobre el registro migrado (fase 2) |

### Implementación

#### Funcionalidad 1.1 — Carga, validación y grafo
**Servicios** *(`registro/registro.js`, sin git ni GitHub)*
- Lectura y escritura de nodos con YAML en modo JSON, para que fechas y hashes queden como texto.
- Carga recursiva por nivel con el patrón de folio de cada uno.
- Estado derivado del objetivo y la épica.
- Validación de campos y relaciones, y construcción del grafo con `parte-de` derivado de las carpetas.

#### Funcionalidad 1.2 — CLI
**Script** *(`registro/index.js`)*
- Conserva las revisiones de git (commits existentes, liberadas fuera de `main`) y de GitHub (`--github`) que ya tenía el script.
- Resumen por épica → objetivo → actividad, `--todas` y `--json`.

#### Funcionalidad 1.3 — Explicación del formato
- `registro/SKILL.md` reemplaza al README y al schema de `.activities/`.

---

## Fase 2 — Migración del registro existente

**Entrega:** `.activities/` contiene el árbol nuevo con las 5 épicas y las 29 actividades de hoy, más esta actividad, y el grafo anterior se retira.
**Depende de:** Fase 1, porque el validador es el que comprueba la migración.
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

- Cada épica es una carpeta `EP-xx/` con su `epica.md`; cada `DL-0xx` es un objetivo `DL-0xx/` con una actividad `DL-0xx-01/` que conserva `tipo`, `titulo`, `descripcion`, `estado`, `rama`, `pr`, `commits`, `version`, `inicio`, `cierre` y `nota`.
- Las relaciones que no eran `parte-de` se conservan y apuntan a los nuevos folios de actividad (`DL-003` → `DL-003-01`).
- Los 4 documentos de `docs/` están en su actividad con número (`01-…`); `bug-links-analisis.md` queda en `DL-012-01` y el nodo `DL-013-01` lo referencia.
- DL-023, DL-029 y esta actividad, que no tenían épica, quedan en la nueva `EP-06`. **Pendiente de confirmar por el usuario.**
- Se retiran `grafo.json`, `schema.json`, `index.js`, `README.md` y `docs/` de `.activities/`.

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | El registro migrado no tiene errores | Todas | `npm run actividades` |
| 2 | Por cada nodo anterior, los campos conservados son idénticos; cada actividad quedó en la épica que tenía | Todas | Comparación con el grafo anterior (script de una sola vez, no se versiona) |
| 3 | Las relaciones migradas son exactamente las anteriores con los folios nuevos, más la de esta actividad con DL-029 | Relaciones | ídem |

### Implementación

**Migración** *(script de una sola vez, fuera del repositorio)*
- Genera el árbol desde el `grafo.json` anterior, respaldado antes de tocarlo, y lo comprueba contra él antes de reemplazar `.activities/`.

---

## Fase 3 — Skills, agentes y documentación

**Entrega:** quien trabaje una actividad encuentra, en la skill `activity`, los agentes, las convenciones y `CLAUDE.md`, el flujo descrito con la estructura nueva.
**Depende de:** Fases 1 y 2.
**Estado:** Pendiente
**Commit:** —

### Resultado esperado

- Ninguna skill, agente ni documento cita `grafo.json`, `schema.json`, `.activities/docs/`, `.activities/README.md`, la arista `parte-de` ni el campo `docs` o `actualizado`.
- Las fases escriben sus documentos en la carpeta de la actividad con el número que les toque (`.activities/<épica>/<objetivo>/<actividad>/NN-<fase>.md`) y los enlazan sin campo `docs`.
- La rama y el título del commit llevan el folio de la actividad; el PR sigue abriéndose hacia `release`.
- `.activities/` ya no se excluye de los commits, y la regla pasa a: solo se agregan los archivos de la actividad en curso.
- `CLAUDE.md` describe el registro nuevo y que `.activities/` se versiona.

#### Pruebas y criterios de aceptación

| # | Criterio de aceptación | Funcionalidad | Cómo se prueba |
|---|------------------------|---------------|----------------|
| 1 | No quedan referencias a lo retirado | Todas | `grep` de `grafo.json`, `schema.json`, `.activities/docs`, `parte-de` y `actualizado` en `CLAUDE.md`, `.claude/skills` y `.claude/agents` |
| 2 | Las rutas citadas existen y son coherentes con `registro/SKILL.md` | Todas | Revisión manual de cada archivo tocado |

### Implementación

**Documentación** *(17 archivos)*
- Skill `activity` y sus fases `analisis`, `alcance`, `implementacion` y `casos-uso`, con sus plantillas.
- `convenciones/git` (`ramas`, `commits`) y `procesos/subir-pr`.
- Agentes `documentador`, `ejecutor-casos-prueba` y `explorador-sistema`.
- `CLAUDE.md`, sección «Registro de actividades».

---

## Entregables transversales

- Las skills y agentes que esta actividad actualiza existen solo en `DL-029` hasta que esa rama se integre; esta actividad **depende de DL-029** y no puede integrarse antes.
- Al versionar `.activities/`, los análisis y notas de las actividades dejan de ser locales.
- Los hashes de `commits` de esta actividad se registran en su nodo en un commit de seguimiento, porque un commit no puede contener su propio hash.
