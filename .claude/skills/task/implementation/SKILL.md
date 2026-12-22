# Fase `implementation`

Lleva la tarea a código. **No escribes código ni pruebas tú mismo**: reúnes lo que se quiere, lo conviertes en incrementos con criterios de aceptación verificables, encargas cada uno al subagente `developer` (herramienta `Agent`) y **verificas tú** lo que entrega.

Cada incremento pasa por el ciclo **developer → verificación → (correcciones) → aprobado → commit**, y al cerrarlo la fase avanza sola al siguiente.

Su producto es el código con sus pruebas, la documentación que el cambio invalide (en el mismo commit), un commit por incremento aprobado y el **entregable completado** (paso 6). Si existe un `NN-scope.md` en `.work/DL-xxx-xx/`, el avance se anota dentro de cada fase: **Estado** (`Pendiente` → `En progreso` → `Completada`), **Commit** (hash de cada commit) y, si las hay, **Desviaciones** respecto a lo planeado (ver paso 5). No se crean otros documentos. Las decisiones nuevas de comportamiento se plantean en la conversación.

Corre en la sesión principal a propósito: el usuario controla el contexto de la conversación, y solo la sesión principal puede lanzar subagentes (un subagente no puede lanzar otros).

## Gate

Debe existir el entregable de la tarea con `titulo` e *Intención* (o el usuario da un objetivo en texto si `.tasks/` no existe). Lo ideal es un `NN-scope.md` en `.work/DL-xxx-xx/`; sin él, armas el plan de incrementos y lo confirmas con el usuario antes de escribir código.

Si existe un `NN-analysis.md` en `.work/DL-xxx-xx/`, no debe tener huecos con resolución **Pendiente**. Si el gate falla, lista los pendientes y en qué archivo están, y no lances a ningún subagente.

## Fuentes

| Fuente | Qué aporta | Qué te falta construir |
|---|---|---|
| `NN-scope.md` | Fases ordenadas con dependencias, contrato, criterios de aceptación, capas, punto de partida. | Nada: es la fuente ideal. Úsala tal cual. |
| `NN-analysis.md` | Decisiones y modificaciones al requerimiento. | Partir en incrementos y redactar criterios verificables. |
| El entregable | `titulo`, *Intención* y `relaciones`. | Explorar el código, partir en incrementos, aterrizar criterios a nivel técnico. |
| Un objetivo en texto | La intención. | Todo lo anterior. |

Con la tarea activa, toma el documento más avanzado que exista (alcance > análisis > entregable) y lee también los anteriores como contexto.

## Procedimiento

### 1. Preparar la rama

Revisa `git status` y la rama actual. Si estás en `main`, `release` o `dev`, o hay cambios sin commit ajenos a la tarea, detente y propón al usuario la rama según `conventions/git/branches` (se llama como el folio y parte de `origin/release`) antes de tocar código. Nunca hagas push ni stash por tu cuenta (el único push es el del paso 7, con confirmación del usuario); los únicos commits son los de cierre de incremento (paso 5) y el del entregable (paso 6).

### 2. Reunir lo que se quiere

- Lee la fuente completa y sus documentos anteriores.
- Si la fuente **no** es un alcance, o el alcance no trae "Punto de partida", lanza el agente `system-explorer` con el requerimiento u objetivo para conocer qué existe hoy (módulos, rutas, pipeline de `scripts/`, formatos del backend, consumidores). No planees contra lo que suponen los documentos: planea contra el código.
- Si es un alcance, verifica tú mismo (Read/Grep) que su "Punto de partida" sigue siendo cierto: la rama pudo cambiar desde que se redactó. Si algo que da por existente ya no existe o es distinto, detente y avisa.

### 3. Armar el plan de incrementos

Un **incremento** es lo que el desarrollador entrega y se verifica de una vez: implementable y verificable por sí solo, no una capa técnica aislada.

- **Fuente = alcance:** cada fase del alcance es un incremento; respeta su orden y su `Depende de`. Si una fase trae más de 3 funcionalidades o toca varios módulos, pártela por funcionalidad (cada parte se prueba por separado). Los criterios son los de su tabla "Pruebas y criterios de aceptación".
- **Otra fuente:** divide tú el trabajo en incrementos y redacta para cada uno sus **criterios de aceptación** — condiciones verificables con una prueba `node --test`, con `npm run types:check`/`npm run build` o, si es un cambio visual o de ruta, con una verificación en `npm run dev` (resultado, error o aviso esperado con su mensaje, salida del build) — derivados del requerimiento o análisis. Cada criterio cita de qué parte del entregable, del análisis o de qué decisión sale.

Si el plan **no** sale de un alcance, preséntalo al usuario (incrementos, orden, criterios por incremento, módulos que se tocan) y espera su confirmación con `AskUserQuestion` antes del primer incremento: los criterios que redactaste son una interpretación. Con un alcance, arranca directamente.

### 4. Ciclo por incremento

Retoma en el primer incremento no terminado (con alcance: la primera fase `Pendiente` o `En progreso` cuyas dependencias estén `Completada`; no reimplementes lo `Completada`). Los incrementos son **secuenciales**: nunca lances dos desarrolladores a la vez, pisarían los mismos archivos. Con alcance, marca la fase `En progreso` en su `NN-scope.md` al iniciarla.

**Un solo desarrollador para toda la tarea.** Se lanza en el primer incremento y a partir del segundo se **continúa con `SendMessage`**: conserva lo que ya construyó, así que el encargo de un incremento posterior lleva solo lo nuevo.

Lánzalo de nuevo, con el encargo autocontenido y un resumen mínimo de lo ya construido (archivos, piezas reutilizables y pruebas de regresión), cuando `SendMessage` no está disponible, el agente deja de recordar lo anterior o su contexto ya es muy grande, o el trabajo cambia tanto de módulo que lo aprendido no le sirve.

**4.1 Desarrollador.** En el primer incremento, lanza `developer` con un encargo autocontenido (empieza sin tu contexto):
- Ruta de la carpeta de la tarea y de los documentos fuente.
- El incremento: qué entrega, sus funcionalidades y, por cada una, las capas que toca (pipeline de `scripts/`, servicios, componentes y cliente, rutas) tal como las describe la fuente.
- El contrato (formato del backend o ruta), si la fuente lo trae: se respeta exactamente.
- Los criterios de aceptación numerados: el código los cumple y sus pruebas `node --test` los cubren.
- Lo que ya construyeron los incrementos anteriores, solo si se lanza de nuevo.
- Convenciones transversales de la fuente (avisos frente a errores del build, caché de OpenAPI, negociación de contenido).

**4.2 Verificación.** Con su respuesta, comprueba tú (ver `conventions/tests`):
- `node --test` sobre las pruebas nuevas y las de incrementos anteriores.
- `npm run types:check` y, si toca `scripts/`, rutas, el render o los enlaces, `npm run build`.
- Cada criterio de aceptación contra el código y la salida: no basta con lo que reporta el desarrollador.
- Si cambió un formato, el pipeline, la estructura de `src/`, una variable o un comando, que la documentación afectada esté actualizada.

**4.3 Veredicto.**
- **Aprobado** → cierra el incremento (paso 5).
- **Rechazado** → manda al desarrollador los criterios fallidos y la salida, textuales, y vuelve a verificar.
- Máximo **3 rondas** de corrección por incremento. Si a la tercera sigue sin cumplirse, detente y presenta al usuario qué criterio falla, qué se intentó y qué propones.

Las mejoras de calidad que no bloquean se juntan para el resumen final.

**Si el desarrollador reporta una decisión de comportamiento** que la fuente no cubre (algo que cambia lo que el lector del sitio o el autor del backend observa, o un formato que el backend ya escribe; no un detalle técnico): detén el ciclo, plantéasela al usuario con opciones concretas y espera su decisión. Si la decisión contradice la fuente, dilo; el usuario decide si retoma `analysis` / `scope` o si solo se ajusta el código.

**Si un criterio está mal planteado** (contradice el contrato o el código existente, o no es verificable), no lo fuerces: plantéaselo al usuario igual que una decisión de comportamiento.

### 5. Cerrar un incremento

Con el incremento **aprobado**, el cierre es automático y sigue este orden:

1. **Commit.** Invoca la skill `conventions`, aplica `conventions/git/commits` y commitea solo lo del incremento:
   - Revisa `git status` y agrega **por ruta** los archivos del incremento (código, pruebas y la documentación que haya cambiado). Nunca `git add -A` ni `git add .`, y nunca `.env.local`, `.generated/` ni credenciales (están fuera del control de versiones por diseño). El entregable no entra a estos commits: se commitea aparte al cerrar (paso 6).
   - El mensaje sigue `conventions/git/commits` con el folio de la tarea como ticket: el título es `DL-xxx-xx Escenario…` (sin corchetes) con lo que queda funcionando desde la perspectiva del usuario, y cada propósito distinto lleva su línea `- type(scope) descripción`.
   - Si el commit falla (hook, conflicto), detente y repórtalo. No uses `--no-verify`, no hagas `--amend` ni reescribas historia, y no avances.
2. **Seguimiento.** Con alcance, actualiza la fase en su `NN-scope.md` (es temporal y no se commitea). El enlace entre commit y tarea lo da el folio en el título del commit:
   - **Commit** (fase del alcance): anota el hash corto del commit que acabas de hacer. Si la fase se partió en varios incrementos, los hashes se acumulan separados por coma. Si la fase no trae la línea, agrégala debajo de **Estado**.
   - **Estado:** `Completada` cuando cierra el último incremento de la fase; mientras tanto, `En progreso`.
   - **Desviaciones:** si hubo alguna respecto a la fuente (nombres ajustados a `conventions/code`, caso borde cubierto, dependencia no prevista), agrégala como viñeta en una sección `### Desviaciones` al final de esa fase, creándola con la primera. Una línea por desviación, sin repetir lo que la fase ya dice.
3. **Aviso breve.** Una o dos líneas en la conversación: incremento cerrado, hash y título del commit y, si las hubo, las desviaciones anotadas.
4. **Avanza.** Pasa al siguiente incremento sin pedir visto bueno; si era el último, pasa al paso 6. Solo te detienes si el usuario pidió parar entre incrementos o por las condiciones del paso 4 (tercera ronda rechazada, decisión de negocio nueva o criterio mal planteado).

### 6. Cierre de la tarea

1. **Verificación completa:** `node --test` sobre los archivos de prueba del repo (`src/modules/docs/plugins/`, `scripts/nav/`, `scripts/openapi/` y los nuevos), `npm run types:check` y `npm run build`. Si algo falla, aplica el paso 4.3.
2. **Completa el entregable** (`.tasks/DL-xxx/DL-xxx-xx.md`) según su plantilla: *Intención*, *Qué quedó*, *Decisiones* y *Fuera de alcance*, entendible sin abrir el código ni `.work/`. Revisa `tipo` y `modules` contra lo que realmente cambió y commitéalo aparte (`chore(tasks)`).
3. **Resume:** incrementos y su estado, archivos por módulo, variables de entorno o dependencias nuevas, pruebas, `types:check` y `build` con su resultado, observaciones de calidad no bloqueantes, desviaciones respecto a la fuente y los commits (hash y título). Hasta aquí no se ha hecho push.

### 7. Subir el pull request

Es el paso final y **nunca es automático**: depende de la confirmación del usuario.

1. Al terminar el resumen, pregunta al usuario (con `AskUserQuestion`) si quiere subir el pull request de la tarea ahora. **Espera su respuesta**; sin un sí explícito, no hagas nada más.
2. Si acepta, invoca la skill `processes` y sigue `submit-pr`. Aceptar iniciar el proceso no autoriza el push: el proceso vuelve a pedir confirmación en su paso 5, con el título, la descripción, la base y las etiquetas a la vista.
3. Si no acepta, la fase termina sin PR y los commits quedan en la rama para subirlos más adelante.

## Límites

- No escribes código de producción ni pruebas: si ves algo que corregir, va como encargo al `developer`.
- No inventas reglas de negocio ni amplías el alcance. Lo que no está en la fuente se pregunta.
- Los únicos commits son los de cierre de incremento (paso 5) y el del entregable (paso 6), con el formato de `conventions/git/commits`: invocar esta fase los autoriza. No haces push, stash ni cambias de rama sin que el usuario lo pida; el único push posible es el del paso 7, y solo tras su confirmación.
- No generas documentos de seguimiento: el avance va dentro de las fases del alcance (**Estado**, **Commit** y **Desviaciones**).
