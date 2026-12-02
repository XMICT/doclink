# Registro de actividades

Formato y herramientas del registro que vive en `.activities/`. El registro **solo contiene nodos y documentos de trabajo**; el script que lo valida, su prueba y esta explicación viven aquí, en la skill, y no en `.activities/`. Lo leen el dispatcher `activity` y todas sus fases cuando hay que crear o actualizar un nodo.

`.activities/` **se versiona**: cada actividad va en su rama y toca solo su carpeta, por lo que dos ramas no chocan al registrar su trabajo.

## Estructura

Épica → objetivo → actividad. Cada nivel es una carpeta que se llama **solo con su folio**:

```
.activities/
└── EP-06/                          épica (categoría): agrupa objetivos
    ├── epica.md
    └── DL-030/                     objetivo: lo que se quiere lograr
        ├── objetivo.md
        └── DL-030-01/              actividad: un trabajo con su rama, su PR y sus commits
            ├── actividad.md
            ├── 01-alcance.md       documentos de la actividad, numerados por orden de creación
            └── 02-casos-uso.md
```

| Nivel | Folio | Ejemplo | Cómo se asigna |
|---|---|---|---|
| Épica | `EP-xx` | `EP-06` | El siguiente libre. Si ninguna épica encaja, se propone una nueva al usuario antes de crearla |
| Objetivo | `DL-xxx` | `DL-030` | El siguiente libre en **todo** el registro (el número no se reinicia por épica) |
| Actividad | `DL-xxx-xx` | `DL-030-01` | El siguiente libre **dentro de su objetivo** |

Un folio nunca se reutiliza, aunque su actividad se descarte. Para calcular el siguiente: `ls .activities/*/ | grep -E '^DL-[0-9]{3}$' | sort | tail -1`.

El folio de la **actividad** es el que nombra la rama (`DL-030-01`) y abre el título del commit (`DL-030-01 Escenario…`). El objetivo y la épica no tienen rama propia.

## Nodos

Cada nodo es un `.md` con los metadatos en un bloque YAML al inicio y, debajo, el texto del requerimiento (obligatorio: una o dos oraciones o lo que haga falta para entenderlo sin leer el código).

### `actividad.md`

```markdown
---
id: DL-030-01
tipo: refact
titulo: El equipo registra sus actividades en carpetas…
estado: en-curso
rama: DL-030-01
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
| `tipo` | sí | `feat`, `fix`, `refact`, `hotfix`, `chore`, `recovery` (los de la skill `convenciones/git/commits`) |
| `titulo` | sí | Escenario desde la perspectiva del usuario, como el título de un commit |
| `estado` | sí | `pendiente` → `en-curso` → `en-revision` → `en-release` → `liberada`; o `descartada` |
| `rama`, `pr`, `commits`, `version`, `inicio`, `cierre`, `nota` | no | `commits` son los hashes tal como quedaron en `dev` (o en su rama si no llegaron); fechas `AAAA-MM-DD`; `version` `vX.Y.Z` |
| `relaciones` | no | Lista de `{tipo, a, nota?}`; ver abajo |

### `objetivo.md` y `epica.md`

Solo `id`, `titulo` y, opcionalmente, `nota` y `relaciones`; la épica admite además `inicio` y `cierre`. **No llevan `estado`**: se deriva de sus actividades (todas liberadas → liberado; todas pendientes → pendiente; todas en release o liberadas → en release; descartadas aparte; cualquier otra mezcla → en curso). Así nadie tiene que actualizarlo ni chocar al hacerlo.

### Estado de la actividad

```
pendiente → en-curso → en-revision → en-release → liberada
                                   ↘ descartada
```

`pendiente`: aún no empieza · `en-curso`: hay trabajo local o rama activa · `en-revision`: PR abierto · `en-release`: integrada en `release`, falta `main` · `liberada`: en `main` · `descartada`: no se hará.

## Relaciones

Se declaran en el nodo de **origen** y apuntan a cualquier folio. La pertenencia (actividad → objetivo → épica) **no se declara: la dan las carpetas**.

| `tipo` | Significado |
|---|---|
| `depende-de` | Necesita que `a` exista primero |
| `corrige` | Arregla un defecto introducido por `a` |
| `reemplaza` | Deja obsoleto a `a` |
| `relacionada` | Comparten contexto, sin dependencia |

Agrégalas solo cuando la relación sea real y verificable.

## Documentos

Los análisis y notas largas van en la carpeta del nodo al que pertenecen, **numerados por orden de creación** (`01-analisis.md`, `02-alcance.md`, `03-casos-uso.md`); el número lo da el orden en que se crean, no la fase. El script avisa de los que no llevan número. `actividad.md`, `objetivo.md` y `epica.md` no se numeran.

## Validar y consultar

```bash
npm run actividades              # valida el registro y muestra el árbol de lo que no está liberado
npm run actividades -- --todas   # incluye también lo liberado o descartado
npm run actividades -- --github  # compara el estado de cada PR con GitHub (requiere gh)
npm run actividades -- --json    # imprime el grafo consolidado (nodos y aristas) en lugar del resumen
```

El script (`index.js`, con la lógica en `registro.js` y sus pruebas en `registro.test.mjs`) recorre las carpetas, arma el grafo en memoria y revisa:

- **Errores** (código 1): carpeta que no es un folio, `id` distinto del nombre de la carpeta, folios duplicados, actividad fuera de su objetivo, nodo sin archivo, campos obligatorios, desconocidos o con formato inválido, relaciones a nodos inexistentes y commits que no existen.
- **Avisos:** documentos sin número, objetivos sin actividades, actividades en revisión sin PR, en release o liberadas sin fecha de cierre, liberadas con commits que no están en `main` o en release cuyos commits ya llegaron a `main`.
- **Avisos de GitHub** (con `--github`): estados que no coinciden con su PR y PRs sin actividad registrada.

El grafo consolidado no se guarda en ningún archivo: se arma cada vez que se necesita.

## Al editar el registro

1. Edita solo los archivos de tu actividad.
2. Ejecuta `npm run actividades` y no des la edición por terminada mientras reporte **errores**. Menciónale los avisos al usuario; no los corrijas sin preguntar.
3. Los hashes de `commits` se registran después de hacer el commit; ese cambio al nodo va en un commit de seguimiento (`chore(actividades)`).
