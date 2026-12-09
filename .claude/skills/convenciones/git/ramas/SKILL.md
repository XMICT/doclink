---
name: convenciones/git/ramas
description: Flujo de ramas de doclink (release → main para publicar, dev para probar), nombre de rama (solo el folio de la actividad, DL-xxx-xx, desde origin/release), ciclo de una actividad y versiones (semver de package.json, commit `[vX.Y.Z]`). Leer al inicio de cualquier plan de trabajo para proponer la rama antes de escribir código, y siempre que haya que decidir de dónde partir, cómo nombrar una rama o qué versión sube.
---

# convenciones/git/ramas — Ramas y versiones

Tres ramas permanentes: `main`, `release` y `dev`. El mensaje de commit se escribe con [`commits`](../commits/SKILL.md); lo que Claude puede y no puede hacer con git está en [`git`](../SKILL.md).

---

## 1. Las tres ramas y cómo se mueven

```
main      ●──────────────●────  publicado · cada versión queda en su commit [vX.Y.Z]
           ↑
release   ●───●───●───●──●────  DE AQUÍ SALE TODO TRABAJO NUEVO
           ↑     ↑    ↑
DL-029     ●─●   ●─●  ●─●       ramas de trabajo: salen de origin/release, PR hacia release

dev       ●───●──●────●──────  integración y pruebas: se integra a mano, nunca por PR
```

| Rama | Qué es | Quién escribe en ella |
|---|---|---|
| `main` | Lo publicado. Recibe `release` por pull request | Nadie directo |
| `release` | **El punto de partida del equipo.** Trabajo aprobado, esperando publicarse | Nadie directo: recibe las ramas de trabajo por PR (squash; el commit lleva el título del PR, `[DL-xxx-xx] …`) |
| `dev` | Integración y pruebas. Acumula lo que se quiere probar junto | Nadie directo: el usuario integra ahí las ramas de trabajo |
| `DL-xxx-xx` | Una actividad | Aquí van todos los commits |

**`dev` nunca sube.** Contiene trabajo sin aprobar; integrarlo hacia `release` se llevaría todo eso. Si alguien lo pide, adviértelo antes.

**Una rama nueva sale de `origin/release`**, nunca de `dev` ni del `release` local (suele estar desfasado).

---

## 2. Al inicio de un plan: proponer la rama

Comprueba primero dónde estás:

```bash
git rev-parse --abbrev-ref HEAD && git status --short
```

Si ya está en la rama de la actividad, dilo y sigue. Si no, antes de escribir la primera línea de código y con el plan ya claro, entrega **tres cosas y una pregunta**:

> **Rama:** `DL-030-01`
> **Sale de:** `origin/release` (actualizada)
> **Descripción:** Un enlace roto entre páginas avisa en el build en lugar de detenerlo. Toca el plugin `remark-validate-links`.
>
> ¿El commit lo haces tú o lo hago yo cuando terminemos?

Y el comando para crearla:

```bash
git fetch origin
git switch -c DL-030-01 origin/release
git branch --unset-upstream        # la rama hereda el upstream de origin/release: se quita
```

Si ya hay trabajo de otra actividad en el árbol actual, la rama nueva va en **su propio worktree** (`git worktree add ../doclink-DL-030-01 -b DL-030-01 origin/release`), no sobre ese árbol.

La respuesta a la pregunta **vale para todo el trabajo**: no la repitas en cada commit. Si el usuario no contesta, **lo hace él**: preparas todo y le dejas el mensaje escrito. Si el trabajo corre dentro de una fase que ya autoriza sus commits (`activity/implementacion`), no hace falta preguntar.

---

## 3. Nombre de rama

**La rama se llama solo con el folio de la actividad:** `DL-023-01`, `DL-028-01`. Sin prefijo de tipo (`fix/`, `feat/`) y sin descripción: el tipo ya queda en el título del commit y en el campo `tipo` de su `actividad.md`, y el campo `rama` lleva el folio.

| ✓ | ✗ |
|---|---|
| `DL-023-01` | `fix/DL-023-01-nombre-corto` |
| `DL-028-01` | `refact/DL-028-01-modulos` |

- El folio sale de `.activities/`: el siguiente `DL-xxx-xx` libre dentro de su objetivo, o un objetivo `DL-xxx` nuevo si es un trabajo distinto (nunca se reutiliza un folio).
- Una actividad distinta va en **su propia rama** desde `origin/release`, aunque se pida en medio de otra.
- Las ramas históricas sin folio (`feat/…`, `fix/…`, `hotfix/…`) conservan su nombre; no se renombran ni se usan de modelo.
- Una corrección de algo que ya está en `release` sin publicar es una **actividad nueva** con su propio folio y una relación `corrige` en su `actividad.md`; una corrección que aún está en su rama se hace en esa misma rama.

---

## 4. El ciclo de una actividad

| Paso | Quién | Qué |
|---|---|---|
| 1 | Claude propone | Rama y descripción ([sección 2](#2-al-inicio-de-un-plan-proponer-la-rama)), y pregunta quién commitea |
| 2 | Usuario o Claude | Crea la rama desde `origin/release` actualizada y registra la actividad `en-curso` en `.activities/` |
| 3 | Ambos | Trabajo y commits en la rama (mensaje con `convenciones/git/commits`) |
| 4 | **Usuario** | `git push -u origin <rama>`. Claude nunca, salvo dentro de `procesos/subir-pr` con confirmación |
| 5 | Usuario | Para probar junto con otras: integra la rama en `dev` (`git switch dev && git pull && git merge --no-ff <rama> && git push`) |
| 6 | Usuario | Si la prueba falla, se corrige **en la rama**, nunca en `dev` |
| 7 | Usuario | Actualiza la rama con `release` antes del PR: `git fetch origin && git merge origin/release` |
| 8 | Usuario | Pull request hacia `release`, con título `[DL-xxx-xx] …`. Claude solo lo abre con `procesos/subir-pr`; la actividad pasa a `en-revision` y luego a `en-release` |
| 9 | Usuario | Al publicar: pull request de `release` a `main` y commit de versión (sección 5); las actividades pasan a `liberada` |

Claude participa en los pasos 1 y 3, y propone el contenido de los pasos 8 y 9. El resto es del usuario. El estado de cada actividad sigue `pendiente → en-curso → en-revision → en-release → liberada` (o `descartada`), según [`definicion`](../../../activity/definicion/SKILL.md).

---

## 5. Versiones

La versión es el campo `version` de `package.json` (semver `X.Y.Z`; hoy `0.3.0`) y hay un tag de git por versión publicada (`v0.3.0`). El commit que la sube tiene el formato `[vX.Y.Z] Título` y, además de cambiar `package.json`, deja las actividades publicadas como `liberada` en `.activities/`:

```
[v0.3.0] Las 16 actividades integradas en release pasan a liberadas
```

| Qué sale | Qué número sube | Ejemplo |
|---|---|---|
| Solo correcciones (`fix`) | parche | `0.3.0` → `0.3.1` |
| Funcionalidad nueva o mejora que no rompe lo que ya renderizaba | menor | `0.3.1` → `0.4.0` |
| Cambio incompatible en un formato que consumen los repositorios hermanos | mayor | `0.4.0` → `1.0.0` |

El criterio de mayor/menor/parche lo confirma el usuario; no lo decidas solo. Para saber qué versión sigue:

```bash
node -p "require('./package.json').version"   # la versión actual
git tag --sort=-v:refname | head -3           # las publicadas
```

El historial anterior a `0.3.0` usa `v0.2.3 - fix(nav) …`; no se imita.

---

## 6. Referencia rápida

| Quiero… | Comando |
|---|---|
| Saber dónde estoy | `git rev-parse --abbrev-ref HEAD && git status --short` |
| Empezar una actividad | `git fetch origin && git switch -c DL-xxx-xx origin/release && git branch --unset-upstream` |
| Ver qué entra al commit | `git status --short` · `git diff --cached` |
| Quitar un archivo del commit | `git restore --staged <archivo>` |
| Corregir el último commit (solo en mi rama, sin push) | `git commit --amend` |
| Deshacer el último commit sin perder cambios | `git reset --soft HEAD~1` |
| Ver qué hay en `release` y no en `main` | `git log --oneline main..origin/release` |
| Deshacer algo que ya está en `release` o `main` | `git revert <hash>` en una rama nueva |
