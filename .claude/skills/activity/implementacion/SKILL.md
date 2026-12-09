# Fase `implementacion`

Lleva la actividad a código y a su documentación. **No escribes código, pruebas ni documentación tú mismo**: reúnes lo que se quiere, lo conviertes en incrementos con criterios de aceptación verificables y coordinas a tres subagentes (herramienta `Agent`):

| Subagente | Hace | No hace |
|---|---|---|
| `desarrollador` | Escribe el código del incremento siguiendo `convenciones/codigo`: escalable, legible, coherente con el módulo. | Escribir pruebas, decidir reglas de negocio nuevas. |
| `tester` | Escribe y corre pruebas `node --test` contra los criterios de aceptación, corre `npm run types:check` y `npm run build`, y revisa las buenas prácticas del código entregado. Emite un veredicto. | Corregir el código de producción. |
| `documentador` | Documenta los cambios de doclink (`CLAUDE.md`, `scripts/CLAUDE.md`, `convenciones/documentacion`, documentación de `.claude/`) cuando un formato o comportamiento documentado cambió. | Escribir código o pruebas, hacer commits. |

Cada incremento pasa por el ciclo **desarrollador → tester → (correcciones) → aprobado → commit**, y al cerrarlo la fase avanza sola al siguiente incremento. El `documentador` entra una sola vez, cuando todos los incrementos están cerrados (paso 6), y solo si algo documentado cambió.

**Esta fase no genera ningún documento de seguimiento sobre lo desarrollado.** Su producto es el código con sus pruebas, la documentación de doclink que haya cambiado (que escribe el `documentador` al terminar) y un commit por incremento aprobado más uno por la documentación. El seguimiento vive en `actividad.md` (`estado` y `commits`) y, si existe un `NN-alcance.md` en la carpeta de la actividad, dentro de cada fase: **Estado** (`Pendiente` → `En progreso` → `Completada`), **Commit** (hash de cada commit) y, si las hay, **Desviaciones** respecto a lo planeado (ver paso 5). Fuera del código y de la documentación, es lo único que se escribe: no se crean otros archivos ni secciones. Las decisiones nuevas de comportamiento se plantean en la conversación.

Corre en la sesión principal a propósito: el usuario controla el contexto de la conversación, y solo la sesión principal puede lanzar subagentes (un subagente no puede lanzar otros).

## Gate

Debe existir la actividad `DL-xxx-xx` en `.activities/` con `titulo` y descripción (o el usuario da un objetivo en texto si `.activities/` no existe). Lo ideal es un `NN-alcance.md` en su carpeta; sin él, armas el plan de incrementos y lo confirmas con el usuario antes de escribir código.

Si existe un `NN-analisis.md` en la carpeta de la actividad, no debe tener huecos con resolución **Pendiente**. Si el gate falla, lista los pendientes y en qué archivo están, y no lances a ningún subagente.

## Fuentes

| Fuente | Qué aporta | Qué te falta construir |
|---|---|---|
| `NN-alcance.md` | Fases ordenadas con dependencias, contrato, criterios de aceptación, capas, punto de partida. | Nada: es la fuente ideal. Úsala tal cual. |
| `NN-analisis.md` | Decisiones y modificaciones al requerimiento. | Partir en incrementos y redactar criterios verificables. |
| `actividad.md` | `titulo` y descripción del requerimiento. | Explorar el código, partir en incrementos, aterrizar criterios a nivel técnico. |
| Un objetivo en texto | La intención. | Todo lo anterior. |

Con la actividad activa, toma el documento más avanzado que exista (alcance > análisis > `actividad.md`) y lee también los anteriores como contexto.

## Procedimiento

### 1. Preparar la rama

Revisa `git status` y la rama actual. Si estás en `main`, `release` o `dev`, o hay cambios sin commit ajenos a la actividad, detente y propón al usuario la rama según `convenciones/git/ramas` (se llama como el folio y parte de `origin/release`) antes de tocar código. Nunca hagas push ni stash por tu cuenta (el único push es el del paso 8, con confirmación del usuario); los únicos commits son los de cierre de incremento (paso 5) y el de la documentación (paso 6).

### 2. Reunir lo que se quiere

- Lee la fuente completa y sus documentos anteriores.
- Si la fuente **no** es un alcance, o el alcance no trae "Punto de partida", lanza el agente `explorador-sistema` con el requerimiento u objetivo para conocer qué existe hoy (módulos, rutas, pipeline de `scripts/`, formatos del backend, consumidores). No planees contra lo que suponen los documentos: planea contra el código.
- Si es un alcance, verifica tú mismo (Read/Grep) que su "Punto de partida" sigue siendo cierto: la rama pudo cambiar desde que se redactó. Si algo que da por existente ya no existe o es distinto, detente y avisa.

### 3. Armar el plan de incrementos

Un **incremento** es lo que el desarrollador entrega y el tester aprueba de una vez: implementable y verificable por sí solo, no una capa técnica aislada.

- **Fuente = alcance:** cada fase del alcance es un incremento; respeta su orden y su `Depende de`. Si una fase trae más de 3 funcionalidades o toca varios módulos, pártela por funcionalidad (cada parte se prueba por separado). Los criterios son los de su tabla "Pruebas y criterios de aceptación".
- **Otra fuente:** divide tú el trabajo en incrementos y redacta para cada uno sus **criterios de aceptación** — condiciones verificables con una prueba `node --test`, con `npm run types:check`/`npm run build` o, si es un cambio visual o de ruta, con una verificación en `npm run dev` (resultado, error o aviso esperado con su mensaje, salida del build) — derivados del requerimiento o análisis. Cada criterio cita de qué parte de `actividad.md`, del análisis o de qué decisión sale.

Si el plan **no** sale de un alcance, preséntalo al usuario (incrementos, orden, criterios por incremento, módulos que se tocan) y espera su confirmación con `AskUserQuestion` antes del primer incremento: los criterios que redactaste son una interpretación. Con un alcance, arranca directamente.

### 4. Ciclo por incremento

Retoma en el primer incremento no terminado (con alcance: la primera fase `Pendiente` o `En progreso` cuyas dependencias estén `Completada`; no reimplementes lo `Completada`). Los incrementos son **secuenciales**: nunca lances dos desarrolladores a la vez, pisarían los mismos archivos. Con alcance, marca la fase `En progreso` en su `NN-alcance.md` al iniciarla.

**Un solo desarrollador y un solo tester para toda la actividad.** Se lanzan en el primer incremento y a partir del segundo se **continúan con `SendMessage`**, sin lanzar otros: conservan lo que ya construyeron y probaron, así que el encargo de un incremento posterior lleva solo lo nuevo, sin repetir la fuente ni lo anterior. Es lo que evita pagar otra vez un contexto que ya tienen.

Lánzalos de nuevo, con el encargo autocontenido y un resumen mínimo de lo ya construido (archivos y piezas reutilizables, y las pruebas de regresión), cuando:
- `SendMessage` no está disponible.
- El agente deja de recordar lo anterior o su contexto ya es muy grande (por ejemplo, tras varios incrementos o rondas largas).
- Cambia de módulo o de capa de forma que lo ya aprendido no le sirve.

**4.1 Desarrollador.** En el primer incremento, lanza `desarrollador` con un encargo autocontenido (empieza sin tu contexto). En los siguientes, continúalo con `SendMessage` y pasa solo el incremento, sus criterios, el contrato si cambia y las convenciones transversales que sean nuevas. El encargo completo lleva:
- Ruta de la carpeta de la actividad y de los documentos fuente.
- El incremento: qué entrega, sus funcionalidades y, por cada una, las capas que toca (pipeline de `scripts/`, servicios, componentes y cliente, rutas) tal como las describe la fuente.
- El contrato (formato del backend o ruta), si la fuente lo trae: se respeta exactamente.
- Los criterios de aceptación del incremento (para que sepa qué se va a probar, no para que escriba las pruebas).
- Lo que ya construyeron los incrementos anteriores (archivos y piezas reutilizables), solo si se lanza de nuevo; si se continúa, ya lo sabe.
- Convenciones transversales de la fuente (avisos frente a errores del build, caché de OpenAPI, negociación de contenido).

**4.2 Tester.** Con la respuesta del desarrollador, lanza `tester` (o continúalo con `SendMessage` si ya está vivo) con:
- Los criterios de aceptación del incremento, numerados.
- Los archivos creados y modificados que reportó el desarrollador, y el contrato si existe.
- Las pruebas que dejaron los incrementos anteriores, para correrlas como regresión (si se continúa, basta con pedirle que las corra otra vez).

**4.3 Veredicto.**
- **Aprobado** → cierra el incremento (paso 5).
- **Rechazado** → manda al desarrollador las observaciones **bloqueantes** del tester, textuales, con los criterios fallidos y la salida de las pruebas. Continúa al mismo desarrollador con `SendMessage` si está disponible; si no, lánzalo de nuevo con el encargo original más las observaciones. Después, continúa al mismo tester para que vuelva a verificar.
- Máximo **3 rondas** de corrección por incremento. Si a la tercera sigue rechazado, detente y presenta al usuario qué criterio no se cumple, qué intentó el desarrollador y qué propone el tester.

Las observaciones **no bloqueantes** (mejoras de calidad) no detienen el ciclo: júntalas para el resumen final.

**Si un subagente reporta una decisión de comportamiento** que la fuente no cubre (algo que cambia lo que el lector del sitio o el autor del backend observa, o un formato que el backend ya escribe; no un detalle técnico): detén el ciclo, plantéasela al usuario con opciones concretas y espera su decisión. Si la decisión contradice la fuente, dilo; el usuario decide si retoma `analisis` / `alcance` para documentarla o si solo se ajusta el código.

**Si el tester encuentra que un criterio está mal planteado** (contradice el contrato o el código existente, o no es verificable), no lo fuerces: plantéaselo al usuario igual que una decisión de comportamiento.

### 5. Cerrar un incremento

Con el veredicto **Aprobado**, el cierre es automático y sigue este orden:

1. **Commit.** Invoca la skill `convenciones`, aplica `convenciones/git/commits` y commitea solo lo del incremento:
   - Revisa `git status` y agrega **por ruta** los archivos que reportaron el `desarrollador` y el `tester` (código y pruebas). Nunca `git add -A` ni `git add .`, y nunca `.env.local`, `.generated/` ni credenciales (están fuera del control de versiones por diseño). Los archivos de `.activities/` no entran a estos commits: se registran aparte (paso 2).
   - El mensaje sigue `convenciones/git/commits` con el folio de la actividad como ticket: el título es `DL-xxx-xx Escenario…` (sin corchetes) con lo que queda funcionando desde la perspectiva del usuario, y cada propósito distinto lleva su línea `- type(scope) descripción`.
   - Si el commit falla (hook, conflicto), detente y repórtalo. No uses `--no-verify`, no hagas `--amend` ni reescribas historia, y no avances.
2. **Seguimiento.** Registra el commit en `actividad.md`: agrega su hash corto a `commits` y mantén `estado: "en-curso"`. Con alcance, actualiza además la fase en su `NN-alcance.md`. Un commit no puede contener su propio hash, así que estos cambios no entran al commit del incremento: se acumulan y se commitean juntos en un commit de seguimiento (`chore(actividades)`) al cerrar la actividad. Si `.activities/` no existe, informa el hash al usuario y sigue.
   - **Commit** (fase del alcance): anota el hash corto del commit que acabas de hacer. Si la fase se partió en varios incrementos, los hashes se acumulan separados por coma. Si la fase no trae la línea, agrégala debajo de **Estado**.
   - **Estado:** `Completada` cuando cierra el último incremento de la fase; mientras tanto, `En progreso`.
   - **Desviaciones:** si hubo alguna respecto a la fuente (nombres ajustados a `convenciones/codigo`, caso borde cubierto, dependencia no prevista), agrégala como viñeta en una sección `### Desviaciones` al final de esa fase, creándola con la primera. Una línea por desviación, sin repetir lo que la fase ya dice.
3. **Aviso breve.** Una o dos líneas en la conversación: incremento cerrado, hash y título del commit y, si las hubo, las desviaciones anotadas.
4. **Avanza.** Pasa al siguiente incremento sin pedir visto bueno; si era el último, pasa al paso 6. Solo te detienes si el usuario pidió parar entre incrementos o por las condiciones del paso 4 (tercera ronda rechazada, decisión de negocio nueva o criterio mal planteado).

### 6. Documentar la actividad

Cuando todos los incrementos estén aprobados y commiteados, la documentación es automática y no pide visto bueno:

1. **Verificación completa.** Pide al `tester` (continúalo con `SendMessage` si sigue vivo) una corrida de todo: `node --test` sobre los archivos de prueba del repo (`src/modules/docs/plugins/`, `scripts/nav/`, `scripts/openapi/` y los nuevos), `npm run types:check` y `npm run build`. Si algo falla, aplica el paso 4.3 antes de documentar: se documenta código verificado.
2. **Agente `documentador`.** Es un agente nuevo, que no estuvo en los incrementos. Lánzalo solo si algo documentado cambió (un formato que consume doclink, el pipeline de `scripts/`, la estructura de `src/`, una variable de entorno o un comando): en **modo implementación**, con un encargo autocontenido: los commits de los incrementos (hashes), el `NN-alcance.md` si existe y los archivos de documentación que podrían verse afectados (`CLAUDE.md`, `scripts/CLAUDE.md`, `.claude/skills/convenciones/documentacion/`). Cómo se documenta lo define el agente: no repitas ni sustituyas sus instrucciones en el encargo.
3. **Commit.** Con las mismas reglas del paso 5.1: aplica `convenciones/git/commits` y agrega por ruta solo los archivos que reportó el `documentador`. Si no modificó nada, no hay commit de documentación.
4. Si no cambió nada documentado, no hay paso de documentación: anótalo en el resumen del cierre y sigue. Si el agente no pudo documentar algo por otra razón (le falta información o encuentra una contradicción con el código), detente y repórtalo: el código ya está commiteado y no se pierde nada.

### 7. Cierre de la actividad

- Resume: incrementos y su estado, archivos por módulo, variables de entorno o dependencias nuevas, pruebas, `types:check` y `build` con su resultado, observaciones de calidad no bloqueantes que quedaron, desviaciones respecto a la fuente y lo que documentó el `documentador`.
- Los commits ya se hicieron: incluye su lista (hash y título), con el de la documentación. Hasta aquí no se ha hecho push.
- Si la fuente era un alcance, informa que la actividad está lista para `casos-uso`.
- Deja `actividad.md` con `estado: "en-curso"` y todos los `commits` registrados, y commitea ese seguimiento (`chore(actividades)`); pasa a `en-revision` al subir el PR (paso 8). Ejecuta `npm run actividades`.

### 8. Subir el pull request

Es el paso final y **nunca es automático**: depende de la confirmación del usuario.

1. Al terminar el resumen del paso 7, pregunta al usuario (con `AskUserQuestion`) si quiere subir el pull request de la actividad ahora. **Espera su respuesta**; sin un sí explícito, no hagas nada más.
2. Si acepta, invoca la skill `procesos` y sigue `subir-pr`. Aceptar iniciar el proceso no autoriza el push: el proceso vuelve a pedir confirmación en su paso 5, con el título, la descripción, la base y las etiquetas a la vista.
3. Si no acepta, la fase termina sin PR y los commits quedan en la rama para subirlos más adelante.

## Límites

- No escribes código de producción, pruebas ni documentación: si ves algo que corregir, va como encargo al subagente que corresponda.
- No inventas reglas de negocio ni amplías el alcance. Lo que no está en la fuente se pregunta.
- Los únicos commits son los de cierre de incremento (paso 5) y el de la documentación (paso 6), con el formato de `convenciones/git/commits`: invocar esta fase los autoriza. No haces push, stash ni cambias de rama sin que el usuario lo pida; el único push posible es el del paso 8, y solo tras su confirmación.
- No generas documentos de seguimiento: el seguimiento va en `actividad.md` (`commits`, `estado`) y, con alcance, dentro de cada fase (**Estado**, **Commit** y **Desviaciones**); no se agrega nada más. La documentación la escribe solo el `documentador`.
