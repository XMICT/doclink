# Registro de tareas

Formato del registro que vive en `.tasks/`. El registro contiene los nodos y documentos de trabajo y, en su raíz, solo `index.js` (el comando `npm run tasks`); la carga y la validación son un hook en `.claude/hooks/registry.js`. Esta explicación del formato vive aquí, en la skill. Lo leen el dispatcher `task` y todas sus fases cuando hay que crear o actualizar un nodo.

`.tasks/` **se versiona**: cada tarea va en su rama y toca solo su carpeta, por lo que dos ramas no chocan al registrar su trabajo.

## Estructura

Épica → objetivo → tarea. Cada nivel es una carpeta: la **épica** se nombra en kebab-case (`continuous-improvement`) y el **objetivo** y la **tarea**, solo con su folio:

```
.tasks/
└── continuous-improvement/           épica (categoría): agrupa objetivos
    ├── epic.md
    └── DL-029/                     objetivo: lo que se quiere lograr
        ├── objective.md
        └── DL-029-02/              tarea: un trabajo con su rama, su PR y sus commits
            ├── task.md
            ├── 01-scope.md       documentos de la tarea, numerados por orden de creación
            └── 02-use-cases.md
```

| Nivel | Nombre de la carpeta | Ejemplo | Cómo se asigna |
|---|---|---|---|
| Épica | kebab-case, sin folio | `continuous-improvement` | Un nombre corto de lo que agrupa. Si ninguna épica encaja, se propone una nueva al usuario antes de crearla |
| Objetivo | folio `DL-xxx` | `DL-029` | El siguiente libre en **todo** el registro (el número no se reinicia por épica) |
| Tarea | folio `DL-xxx-xx` | `DL-029-02` | El siguiente libre **dentro de su objetivo** |

La épica no tiene folio: su nombre de carpeta es su identificador y el `id` de su `epic.md` es ese mismo nombre. Un folio nunca se reutiliza, aunque su tarea se descarte. Para calcular el siguiente: `ls .tasks/*/ | grep -E '^DL-[0-9]{3}$' | sort | tail -1`.

El folio de la **tarea** es el que nombra la rama (`DL-029-02`) y abre el título del commit (`DL-029-02 Escenario…`). El objetivo y la épica no tienen rama propia.

## Nodos

Cada nodo es un `.md` con los metadatos en un bloque YAML al inicio y, debajo, el texto del requerimiento (obligatorio: una o dos oraciones o lo que haga falta para entenderlo sin leer el código).

### `task.md`

```markdown
---
id: DL-029-02
tipo: refact
titulo: El equipo registra sus tareas en carpetas…
estado: en-curso
rama: DL-029-02
pr: 28
commits:
  - 1a2b3c4
version: v0.4.0
inicio: 2026-12-01
cierre: 2026-12-03
nota: Aclaraciones que no caben en la descripción.
relaciones:
  - tipo: depende-de
    a: DL-029-01
    nota: Por qué existe la relación.
---

Qué problema se resolvió o qué se agregó.
```

| Campo | Obligatorio | Valores |
|---|---|---|
| `id` | sí | El folio, igual al nombre de la carpeta |
| `tipo` | sí | `feat`, `fix`, `refact`, `hotfix`, `chore`, `recovery` (los de la skill `conventions/git/commits`) |
| `titulo` | sí | Escenario desde la perspectiva del usuario, como el título de un commit: **menos de 50 caracteres** y sin abusar de preposiciones ni artículos (ver `conventions/git/commits`, "El título"). Aplica también al `titulo` de objetivos y épicas |
| `estado` | sí | `pendiente` → `en-curso` → `en-revision` → `en-release` → `liberada`; o `descartada` |
| `rama`, `pr`, `commits`, `version`, `inicio`, `cierre`, `nota` | no | `commits` son los hashes tal como quedaron en `dev` (o en su rama si no llegaron); fechas `AAAA-MM-DD`; `version` `vX.Y.Z` |
| `relaciones` | no | Lista de `{tipo, a, nota?}`; ver abajo |

### `objective.md` y `epic.md`

Solo `id`, `titulo` y, opcionalmente, `nota` y `relaciones`; la épica admite además `inicio` y `cierre`. **No llevan `estado`**: se deriva de sus tareas (todas liberadas → liberado; todas pendientes → pendiente; todas en release o liberadas → en release; descartadas aparte; cualquier otra mezcla → en curso). Así nadie tiene que actualizarlo ni chocar al hacerlo.

### Estado de la tarea

```
pendiente → en-curso → en-revision → en-release → liberada
                                   ↘ descartada
```

`pendiente`: aún no empieza · `en-curso`: hay trabajo local o rama activa · `en-revision`: PR abierto · `en-release`: integrada en `release`, falta `main` · `liberada`: en `main` · `descartada`: no se hará.

## Relaciones

Se declaran en el nodo de **origen** y apuntan a cualquier folio. La pertenencia (tarea → objetivo → épica) **no se declara: la dan las carpetas**.

| `tipo` | Significado |
|---|---|
| `depende-de` | Necesita que `a` exista primero |
| `corrige` | Arregla un defecto introducido por `a` |
| `reemplaza` | Deja obsoleto a `a` |
| `relacionada` | Comparten contexto, sin dependencia |

Agrégalas solo cuando la relación sea real y verificable.

## Documentos

Los análisis y notas largas van en la carpeta del nodo al que pertenecen, **numerados por orden de creación** (`01-analysis.md`, `02-scope.md`, `03-use-cases.md`); el número lo da el orden en que se crean, no la fase. El script avisa de los que no llevan número. `task.md`, `objective.md` y `epic.md` no se numeran.

## Validar y consultar

```bash
npm run tasks              # valida el registro y muestra el árbol de lo que no está liberado
npm run tasks -- --todas   # incluye también lo liberado o descartado
npm run tasks -- --github  # compara el estado de cada PR con GitHub (requiere gh)
npm run tasks -- --json    # imprime el grafo consolidado (nodos y aristas) en lugar del resumen
```

El script (`.tasks/index.js`) y el hook (`.claude/hooks/registry.js`, donde está la lógica) recorren las carpetas, arman el grafo en memoria y revisan:

- **Errores** (código 1): carpeta que no es un folio, `id` distinto del nombre de la carpeta, folios duplicados, tarea fuera de su objetivo, nodo sin archivo, campos obligatorios, desconocidos o con formato inválido, relaciones a nodos inexistentes y commits que no existen.
- **Avisos:** documentos sin número, objetivos sin tareas, tareas en revisión sin PR, en release o liberadas sin fecha de cierre, liberadas con commits que no están en `main` o en release cuyos commits ya llegaron a `main`.
- **Avisos de GitHub** (con `--github`): estados que no coinciden con su PR y PRs sin tarea registrada.

El grafo consolidado no se guarda en ningún archivo: se arma cada vez que se necesita.

## Al editar el registro

1. Edita solo los archivos de tu tarea.
2. Ejecuta `npm run tasks` y no des la edición por terminada mientras reporte **errores**. Menciónale los avisos al usuario; no los corrijas sin preguntar.
   El hook `.claude/hooks/registry.js` (configurado en `.claude/settings.json`) hace la parte estructural por ti: tras cada `Edit` o `Write` sobre un archivo de `.tasks/` valida el registro y, si hay errores, termina con código 2 y te los devuelve. Corrígelos antes de seguir; los avisos y las comprobaciones de git y GitHub solo salen con `npm run tasks`.
3. Los hashes de `commits` se registran después de hacer el commit; ese cambio al nodo va en un commit de seguimiento (`chore(tasks)`).
