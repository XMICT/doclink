---
name: procesos/subir-pr
description: Formato y rutina para subir el pull request de una actividad de doclink. Verifica la rama, arma título, descripción, base y etiquetas, muestra todo al usuario, y solo con su confirmación hace el push y abre el PR con `gh`; después registra el PR en el nodo de la actividad.
---

# Subir el pull request

Cierra una actividad: toma la rama de trabajo, la publica y abre su PR. Tiene dos partes, el **formato** del PR y la **rutina** para subirlo.

## Autorización

**El push y la creación del PR solo ocurren después de mostrar el resumen (paso 5) y recibir una confirmación explícita** («sube el PR», «sí, súbelo»). La confirmación vale para esa ejecución; en la siguiente se vuelve a pedir. Nunca se deduce de que pidieran «terminar», «dejarlo listo» o «cerrar la actividad», ni de haber aceptado iniciar el proceso: ver el resumen y confirmarlo son dos pasos distintos.

---

## Formato del PR

**Título.** `[DL-xxx-xx] Título`, con el folio **entre corchetes** (a diferencia del commit, que lleva `DL-xxx-xx` sin corchetes) y el título en lenguaje natural, igual que el del commit (`convenciones/git/commits`). Con un solo commit, usa su título. Con varios, redacta el objetivo de toda la actividad, no el del último commit. Es el mismo texto del `titulo` de su `actividad.md`, salvo que lo haya dejado desactualizado.

```
[DL-028] Reorganización del código por módulos y tipo de archivo
[DL-027] Actualización de dependencias y centralización de archivos generados
```

**Base.** Siempre `release`: la rama de la actividad sale de `origin/release` (`convenciones/git/ramas`) y se integra ahí. Solo cambia si el usuario indica otra rama de trabajo como base.

Nunca `dev`: ahí se integra a mano para probar, y no por PR. Si no es claro de dónde salió la rama, comprueba con `git merge-base` contra `origin/release` y pregunta si sigue sin ser claro.

**Etiquetas.** Una sola, según el `tipo` de su `actividad.md` en `.activities/`. Solo las que ya existen en el repo (`gh label list`); no se crean etiquetas nuevas y no hay etiquetas de módulo.

| `tipo` de la actividad | Etiqueta |
|---|---|
| `feat` | `kind/feature` |
| `fix` | `kind/bug` |
| `refact` | `kind/refactor` |
| `mejora` | `kind/improvement` |

Si la actividad no está registrada (o `.activities/` falta), deduce el tipo de los commits (`- type(scope)`). Si el tipo no está en la tabla (`hotfix`, `chore`, `recovery`), no pongas etiqueta por tu cuenta: dilo en el resumen y deja que el usuario elija.

**Revisores.** No asignes ninguno salvo que el usuario lo indique.

**Descripción.** Corta, en lenguaje de negocio y con cada oración en una sola línea. Solo dos secciones: Objetivo y Cambios:

```
## Objetivo
Qué logra la actividad para el usuario, en una o dos oraciones.

## Cambios
- Un punto por cambio, con lo que ahora puede hacer o deja de fallar quien usa el sistema.
```

Si algún cambio altera un formato que los autores del backend ya escriben (`nav.json`, OpenAPI, MDX), dilo en el punto correspondiente. No agregues más secciones ni detalle técnico: eso vive en los commits.

**Documentos de la actividad.** Si el análisis, el alcance o los casos de uso de la actividad (`.activities/`) aportan al revisor, resume en una línea lo que importa dentro de Objetivo o Cambios; si no, omítelo. No pegues su contenido ni agregues una sección de enlaces.

El PR no es draft salvo que el usuario lo pida.

---

## Rutina

1. **Dónde estoy.** `git rev-parse --abbrev-ref HEAD && git status --short`. Si la rama es `main`, `release` o `dev`, detente: un PR sale de una rama de trabajo. Si hay cambios sin commit, dilo y detente; no los commitees tú. El folio sale del nombre de la rama (`DL-xxx-xx`).
2. **Que no exista ya.** `gh pr list --head <rama> --state open`. Si ya hay un PR, muéstralo y detente; no abras otro.
3. **Al día con la base.** `git fetch origin` y `git log --oneline HEAD..origin/<base>`. Si la rama está atrasada, avísalo y propón `git merge origin/<base>`, que es un commit y necesita la autorización del usuario. Si hay conflictos, **detente y señálalos**: los resuelve el usuario.
4. **Verificaciones.** Corre `node --test` sobre los archivos de prueba tocados (o sobre los tres grupos: `src/modules/docs/plugins/`, `scripts/nav/`, `scripts/openapi/`), `npm run types:check` y `npm run build` (ver `convenciones/tests`). Si alguna falla, dilo con la salida y no sigas hasta que el usuario decida.
5. **Resumen y confirmación.** Muestra rama origen, base, título, etiqueta, la descripción completa y los commits que entran (`git log --oneline origin/<base>..HEAD`). Pregunta si lo subes. Sin confirmación explícita, no hagas nada más.
6. **Subir.** Con la confirmación, `git push -u origin <rama>` y luego:

```bash
gh pr create --base <base> --head <rama> --title "<título>" --label "<etiqueta>" --body-file <archivo>
```

La descripción se pasa con `--body-file` desde un archivo temporal para que respete los saltos de línea. Una `--label` por etiqueta.
7. **Registrar en la actividad.** Con el PR creado y si `.activities/` existe, edita su `actividad.md` en `.activities/`: `pr` con el número del PR (entero), `estado: "en-revision"`, y `commits` completo si faltara alguno. Ejecuta `npm run actividades`; los avisos se los mencionas al usuario sin corregirlos. Ese cambio no lo commitees tú: queda para el commit de seguimiento que decida el usuario.
8. **Entregar.** Devuelve la URL del PR y recuerda lo que sigue siendo del usuario: probar en `dev` (merge a mano, sin PR), el merge del PR a `release` y la publicación hacia `main`.

## Nunca

- `git push --force`, ni a la rama de trabajo.
- Hacer merge del PR ni cerrarlo.
- Subir cambios a `main`, `release` ni `dev`.
- Hacer el merge a `dev` por el usuario.
- Resolver conflictos de merge.
- Crear etiquetas o asignar revisores por tu cuenta.
- Subir `.env.local`, `.generated/` ni credenciales: si aparecen en los commits que van a entrar, detente y avisa.
