---
name: conventions/git
description: Reglas de git para Claude en doclink (push, commits, ramas de integración, pull requests, archivos que nunca entran) y acceso al flujo de ramas y al formato del mensaje de commit. Leer antes de proponer o crear una rama, de generar un commit o de usar cualquier comando de git.
---

# conventions/git

Todo lo de git vive aquí. Esta skill fija las reglas que valen siempre; el detalle está en dos archivos:

| Vas a… | Lee | Qué define |
|---|---|---|
| Proponer o crear una rama, decidir de dónde parte, subir una versión | [`branches`](branches/SKILL.md) | Las tres ramas permanentes, nombre de rama (el folio), ciclo de una tarea, versiones |
| Generar el mensaje de un commit | [`commits`](commits/SKILL.md) | Formato del mensaje, tipos y redacción; es el único lugar donde se define |

## Reglas para Claude, sin excepción

- **Nunca hagas `git push`** por tu cuenta: ni a una rama de trabajo, ni con `--force-with-lease`, ni «para que no se pierda». Subir es del usuario; puedes darle el comando exacto. La única excepción es el push que hace el proceso `processes/submit-pr` después de la confirmación explícita del usuario.
- **Nunca hagas commit sin autorización explícita.** Proponer el mensaje se puede siempre. Autorizar es una frase explícita del usuario («haz el commit», «commitea»); **no se deduce** de «integrar», «resolver el conflicto», «terminar» o «dejarlo listo». Cuenta como autorización invocar una fase de skill que declare que su ejecución commitea (por ejemplo `task/implementation`, que commitea cada incremento aprobado), solo para los commits que esa fase declara. Ante la duda, deja los cambios en *staging*, muestra el mensaje propuesto y pregunta.
- **Nunca hagas commit en `main`, `release` ni `dev`.** Son ramas de integración: solo reciben merges. Si la rama actual es una de ellas, **detente y propón la rama de trabajo** antes de tocar nada.
- **Nunca abras un pull request** ni uses `gh pr create` por tu cuenta. Solo lo hace el proceso `processes/submit-pr`, que muestra el resumen y pide confirmación antes de subir.
- **Sin comandos interactivos:** nada de `git add -p`, `git rebase -i` ni `git commit` sin `-m`. Usa `git add` con archivos explícitos y el mensaje con `-m` o con *heredoc*. Si hay que separar cambios mezclados dentro de un mismo archivo, dilo en vez de intentarlo.
- **Revisa `git status` antes de agregar.** Nunca entran `.env.local` ni otro `.env*.local` (credenciales y claves), `.generated/` (se regenera en cada `dev`/`build`) ni `.next/`. Si alguno aparece como pendiente, es un error de configuración: avísalo, no lo agregues. El registro `.tasks/` sí se versiona, pero solo entran los archivos de la tarea en curso (y el del objetivo, si es nuevo); `.work/` nunca entra.
- **Nunca `git add -A` ni `git add .`** cuando haya archivos que no revisaste. Agrega por ruta.
- **Trabajo en paralelo:** si hay más de una rama en curso, cada una vive en su propio worktree; no se cambia de rama sobre un árbol con cambios de otra tarea.
