# Fase `analisis` (opcional)

Lee el requerimiento de la actividad (su `actividad.md`), aterriza qué es lo que realmente se quiere, lo contrasta con doclink y con los formatos que consume del backend, y produce el documento de análisis (`NN-analisis.md` en la carpeta de la actividad): qué se va a hacer, qué incoherencias y huecos se encontraron y qué se decidió sobre cada uno. Es la fuente de verdad conceptual — cualquier decisión de comportamiento observable pasa por aquí antes que por `alcance`.

Este documento suele ser el **punto de partida** de quien retoma la actividad. Debe poder leerse rápido y entenderse sin abrir el código. El *cómo* técnico (módulos, archivos, funciones, cambios en el pipeline de `scripts/`) vive en el documento de alcance (`NN-alcance.md`), no aquí.

## Precondición

El requerimiento es el `actividad.md` de la actividad en `.activities/` (`titulo` y la descripción debajo de los metadatos), que el dispatcher `activity` ya dio de alta.

- Si la actividad no existe, vuelve al dispatcher: se crea antes de analizar.
- Si la descripción es una frase que no alcanza para entender la necesidad, pide al usuario que la amplíe en la conversación; si cambia, actualiza `actividad.md`.
- No avances sin un requerimiento con contenido real.
- Si `.activities/` no existe en esta copia, el requerimiento es el texto que da el usuario y el documento se entrega en la conversación.

Si el `NN-analisis.md` de la carpeta de la actividad ya existe, no repitas la Etapa 1 completa: léelo y continúa en la **Etapa 2, paso 2** (iteraciones). Repite la Etapa 1 solo si el requerimiento cambió desde la última versión (`actividad.md` se editó después que el documento, o el usuario lo indica).

---

## Estilo de redacción

Aplica a todo el documento y también al resumen de la Etapa 1.

- **Claro y conciso.** Frases cortas, una idea por párrafo. Si una frase no le aporta nada al lector, se quita.
- **La conclusión primero.** Cada sección y cada bloque abre con lo que se decidió o lo que pasa; el porqué va después.
- **Lenguaje de negocio.** El lector puede ser PM, QA o un desarrollador que no conoce el módulo. Nombres de tablas, campos o clases solo cuando el lector los necesita para ubicar algo, y entre backticks.
- **Encabezados que se entienden solos**: "El problema que resolvemos", "Lo que el sistema ya resuelve", no "Problemática" o "Contexto técnico".
- **Listas y tablas antes que párrafos largos** cuando hay más de dos elementos comparables. Cada viñeta abre con su idea en **negritas**.
- **Cada hecho en un solo lugar.** El detalle de una regla vive en su decisión; las demás secciones la nombran en una línea y remiten con `(Decisión N)`. La tabla de dependencias es un índice: no repite el porqué.
- **Diagramas con Mermaid, solo si explican algo.** Todo diagrama se escribe en bloque ```` ```mermaid ````. Se incluye cuando entenderlo en prosa costaría más (una cadena de dependencias, una funcionalidad con estados, un flujo de más de dos pasos o participantes); si una frase o una tabla basta, no se dibuja. Nunca en imagen ni en ASCII.
- **Sin relleno**: nada de "es importante mencionar que…", "cabe señalar…", resúmenes que repiten lo anterior ni frases de cortesía.
- **Proporcional.** Una sección opcional que no aplica se omite completa; no se deja con "N/A" ni "Ninguna".

---

## Procedimiento

### Etapa 1 — Reconocimiento

Objetivo: entender qué se quiere realmente y encontrar, **antes de escribir**, las incoherencias y huecos por los que la implementación podría fallar.

**Pasos**

1. **Aterriza lo que realmente se quiere.** Lee `actividad.md` (`titulo`, descripción, `nota` y `relaciones`) y su ubicación en `.activities/` (el objetivo y la épica a los que pertenece y las actividades relacionadas) y responde, en lenguaje de negocio:
   - **Quién** lo necesita y **qué no puede hacer hoy**.
   - **Para qué**: el resultado que busca, no la pantalla o el botón que pide.
   - **Cómo se sabrá que quedó**: los criterios de aceptación que lo comprueban.
   - **Qué deja fuera**, dicho o implícito.

   Si el requerimiento describe una solución ("agregar un campo", "un botón que recalcule") en lugar de una necesidad, reconstruye la necesidad que hay detrás y comprueba que esa solución la resuelve.
2. **Revisa la coherencia del requerimiento, sin abrir código.** Con solo el texto ya se detectan los huecos del grupo *En el requerimiento* (tabla de abajo). Anótalos antes de explorar: son los que más rápido cambian lo que se va a construir.
3. **Explora la implementación actual.** Revisa los módulos de `src/modules/`, el pipeline de `scripts/` y los formatos del backend (`../<BACKEND_REPO>/docs/`) que el requerimiento toca o de los que depende, incluidas las actividades de las que depende y las que dependen de esta (relaciones `depende-de` y `relacionada` en `actividad.md`). Anota el `estado` de cada una (en su `actividad.md`): alimenta el diagrama de dependencias. Si el recorrido es amplio, apóyate en el agente `explorador-sistema`. Cada afirmación sobre el sistema ("ya existe", "no existe", "solo se hace desde…") debe venir de algo que viste en el código. Explora lo suficiente para confirmar o descartar cada afirmación y cada hueco; no diseñes la solución — eso es de `alcance`.
4. **Escanea los huecos contra el sistema** con el grupo *Contra el sistema* de la tabla.

   Un hueco es un punto que **necesita una decisión**: un camino por el que la implementación podría fallar o quedar incompleta aunque se haga exactamente lo que dice el requerimiento. Revisa al menos estas fuentes:

   | Grupo | Tipo | Pregunta guía | Ejemplo |
   |---|---|---|---|
   | **En el requerimiento** | **Incoherencia interna** | ¿Dos partes del requerimiento, o el requerimiento y su padre, piden cosas que no pueden cumplirse a la vez? | El objetivo habla de "todas las sucursales", pero un criterio acota la consulta a la sucursal del usuario. |
   | | **Ambigüedad o criterio no verificable** | ¿Hay términos sin definir o criterios que no se pueden comprobar como cumplidos? | "Mostrar los movimientos relevantes" sin decir cuáles; "el reporte debe cargar rápido". |
   | | **Solución que no cubre la necesidad** | ¿Lo que se pide resuelve el problema planteado, o solo un síntoma? | Se pide un botón para recalcular saldos cuando el problema es que el saldo no se actualiza al cancelar un pago. |
   | **Contra el sistema** | **Dependencia inexistente** | ¿El requerimiento asume algo que doclink o el backend todavía no tienen? | Se pide mostrar un campo en la referencia de la API, pero la spec OpenAPI del backend no lo declara. |
   | | **Caminos alternos de entrada** | ¿El mismo contenido llega o se consume por otra vía que el requerimiento no menciona (la ruta `.md`, `Accept: text/markdown`, `/llms.mdx`, `/api/chat`, la búsqueda, el playground)? | Se pide cambiar cómo se renderiza una página, pero no se contempló su versión en Markdown para IA. |
   | | **Entorno y configuración** | ¿Depende de variables de entorno (`BACKEND_REPO`, `API_URL`, `LLM_GATEWAY_API_KEY`) o de la forma en que se publica el sitio que el requerimiento no define? | Un cambio del playground que asume una `API_URL` accesible desde el navegador. |
   | | **Contenido existente del backend** | ¿Qué pasa con el contenido que los autores del backend ya escribieron y que el requerimiento no considera? | Un marcador nuevo que rompe las páginas que usan el formato anterior. |
   | | **Errores y avisos del build** | ¿Qué pasa cuando el contenido es inválido o falta algo: rompe el build o emite un aviso sin romperlo? | Un enlace a una página fuera del nav: ¿error o aviso `⚠ [enlaces]`? |
   | | **Rendimiento del build** | ¿El cambio afecta el tiempo de construcción, la caché incremental de OpenAPI o el número de páginas generadas? | Expandir todos los specs en cada arranque en lugar de usar la caché. |
   | | **Efecto en otros consumidores** | ¿El cambio altera algo que otro módulo de doclink, el equipo del backend o un cliente de las rutas de IA ya usa? | Cambiar el formato de `llms.txt` que consumen agentes externos. |

   Un hueco puede ser de **comportamiento** (una regla o un flujo que falta, lo que el lector del sitio o el autor del backend ve y puede hacer) o **técnico** (algo que hoy doclink no permite o que choca con lo que ya existe). No es un hueco un detalle de implementación que se resuelve al programar sin cambiar lo que el requerimiento promete (nombres de archivos, cómo se estructura una función): eso se decide en `alcance` o `implementacion`.

**Salida — en la conversación, no en archivo**

Entrega al usuario, con el estilo de redacción de arriba:

1. **Lo que realmente se quiere**: 3-5 líneas con la necesidad (quién, para qué), qué existe hoy y qué falta. Si difiere de lo que el requerimiento pide literalmente, dilo aquí.
2. **Huecos encontrados**: una tabla con `# | Hueco | Tipo | Por qué podría fallar | Decisión que se necesita`, primero los que cambian lo que se va a construir (incoherencias, solución que no cubre la necesidad, dependencias inexistentes). En "Por qué podría fallar" cita la evidencia: el texto del requerimiento o el módulo/flujo del sistema. En "Decisión que se necesita" ofrece opciones concretas cuando las haya.

Si no encontraste huecos, dilo explícitamente y explica qué revisaste. Espera la respuesta del usuario antes de pasar a la Etapa 2: puede resolver huecos en ese momento, descartar alguno o señalar otros.

### Etapa 2 — Escritura e iteraciones

**Pasos**

1. **Escribe el documento** `NN-analisis.md` en la carpeta de la actividad (el siguiente número libre, ej. `01-analisis.md`) con la plantilla [`plantilla.md`](plantilla.md), el criterio de *Qué va en cada sección* y el estilo de redacción. Todo hueco de la Etapa 1 se documenta en *Huecos encontrados* con su **Resolución**:
   - **Resuelto con el usuario** → una `#### Decisión N` en *Decisiones*, y la resolución del hueco remite a ella.
   - **Requiere decisión de alguien más** (negocio, otro equipo) → `**Pendiente** — decide: <quién>`.
   - **Descartado** (no era un hueco real) → se conserva con "No aplica — por qué", para que nadie lo vuelva a abrir.

   Lo que obliga a otro equipo a cambiar algo, o una idea que se pospone, se dice dentro de la propia decisión (en su texto o en *Se descartó*); no hay secciones aparte. Una decisión puede surgir sin hueco previo (algo que el usuario decide durante la iteración); en ese caso su campo *Resuelve* lo dice.
2. **Itera sobre el documento hasta resolver.** En cada ronda:
   - Resuelve en la conversación todo lo que se pueda resolver ahí: pregunta, ofrece opciones concretas y registra la decisión en cuanto se toma, no al final. Solo lo que genuinamente depende de alguien más se queda como hueco **Pendiente**.
   - Actualiza el documento **en su lugar**: un hueco pendiente que se resuelve cambia su resolución a `Decisión N` y se escribe esa decisión; una decisión que cambia se reescribe, no se agrega otra que la contradiga.
   - En la conversación muestra solo lo que cambió, salvo que el usuario pida el documento completo.
3. **Revisión antes de cerrar.**
   - **Duplicados:** busca cada regla importante en el documento; si aparece explicada en más de un lugar, deja el detalle en su decisión y reduce las demás menciones a una línea con `(Decisión N)`.
   - **Relevancia:** si una decisión tiene impacto mínimo, no cambia comportamiento observable o es un detalle de implementación, decide con el usuario si se mantiene, se fusiona con otra o se descarta.
   - **Agrupación:** los grupos de funcionalidad de *Lo que el sistema ya resuelve* y de *Qué se entrega* usan los mismos nombres; ningún entregable queda suelto fuera de un grupo.
   - **Diagramas:** el de dependencias existe y refleja el estado actual de cada actividad; los demás se mantienen solo si siguen aclarando algo.
   - **Orden y numeración:** las decisiones van de mayor a menor desviación (Alta, Media, Baja). Al quitar, fusionar o reordenar, renumera sin dejar huecos y corrige todas las referencias (`Decisión N`, `Hueco N`).
   - **Cierre de huecos:** todo hueco termina en una decisión, un **Pendiente** con quién decide o un "No aplica" con razón; toda decisión nombra el hueco que resuelve (o dice que no tuvo).

---

## Qué va en cada sección

La plantilla agrupa el documento en cinco bloques (`##`); cada uno reúne subsecciones (`###`) que se leen juntas; dentro de ellas, `####` para los grupos por funcionalidad, los huecos y las decisiones. El orden va de lo general a lo específico: qué se busca → desde dónde se parte → qué se entrega → qué se decidió → qué sigue abierto.

| Bloque | Subsección | Obligatoria | Criterio |
|---|---|---|---|
| **Contexto** (bajo el título) | — | Sí | Un párrafo. Más la línea *Documentos relacionados* si existe el alcance. |
| **Planteamiento** | El problema que resolvemos | Sí | 1-3 frases desde el punto de vista del usuario: la necesidad real del paso 1, no la solución que pide el requerimiento. |
| | El objetivo | Sí | 1-2 frases verificables. |
| **Punto de partida** | De qué depende esta actividad | Si hay dependencias o sucesoras | **Diagrama Mermaid obligatorio** (`flowchart LR`) que ubica esta actividad en su cadena: predecesoras a la izquierda, sucesoras a la derecha, cada nodo coloreado por estado (entregada · en desarrollo · esta actividad · pendiente) y una línea de leyenda. Debajo, una fila por actividad con "¿Se modifica?": **No**, o **Sí** con el cambio en una línea y su `(Decisión N)`. |
| | Lo que el sistema ya resuelve | Si hay algo que reutilizar | Lo que **no** se construye, **agrupado por funcionalidad** (un `####` por grupo). Cada viñeta: la capacidad existente y, si lo hay, el matiz que obliga a extenderla. Usa los mismos nombres de grupo que *Qué se entrega*. Diagrama dentro del grupo solo si aclara cómo funciona hoy. |
| **Qué se entrega** | Un `###` por funcionalidad | Sí | **Agrupa los entregables por funcionalidad** (no una lista plana), con los mismos nombres que *Lo que el sistema ya resuelve*. Cada entregable, **una frase**; no explica reglas ni razones: remite a su decisión. Al final del grupo va, si hace falta, **un diagrama que explica la funcionalidad**: el tipo lo dicta lo que haya que aclarar (estados y transiciones → `stateDiagram-v2`; orden entre participantes → `sequenceDiagram`; decisiones y caminos → `flowchart`; relación entre datos → `erDiagram`). Si el diagrama muestra un ciclo de vida, la decisión correspondiente solo lo reconoce y remite aquí. Una funcionalidad con pocos entregables y sin nada difícil de explicar no necesita más que su lista. |
| | Fuera de esta actividad | Si hay algo que el lector podría suponer incluido | Qué queda fuera y dónde vive (otro repositorio, otra actividad, o se pospone). |
| **Decisiones sobre el requerimiento** | Huecos encontrados | Sí | Lo que el análisis detectó en el requerimiento o contra el sistema actual (los tipos de la Etapa 1). Un `####` por hueco con **Tipo**, **Aborda** (comportamiento o técnico), **Qué encontramos** (con evidencia), **Por qué importa** y **Resolución** (Decisión N · Pendiente con quién decide · No aplica con razón). Si no hubo huecos, dilo y di qué se revisó. |
| | Decisiones | Sí | Lo que se decidió sobre los huecos, ordenado de mayor a menor desviación. Un `####` por decisión, catalogada con **Desviación** (Alta · Media · Baja) y **Aborda** (Comportamiento · Técnico), más el hueco que **Resuelve**. Es el único lugar con el detalle de cada regla y su porqué; también recoge lo que se pospone (en *Se descartó*) y lo que otro equipo debe saber o hacer. |

**Cómo se cataloga una decisión**

| Desviación | Cuándo |
|---|---|
| **Alta** | Contradice o revierte un criterio de aceptación o una regla explícita del requerimiento, o recorta o amplía lo que se entrega. |
| **Media** | Agrega o ajusta un comportamiento que el requerimiento no decía, o cambia cómo se cumple, sin contradecirlo. |
| **Baja** | Aclara una ambigüedad o completa un detalle sin cambiar lo pedido. |

| Aborda | Cuándo |
|---|---|
| **Comportamiento** | Reglas, flujos o lo que el lector del sitio o el autor del backend ve y puede hacer. |
| **Técnico** | Cómo se resuelve algo que doclink hoy no permite o que choca con lo existente (pipeline, formatos del backend, módulos compartidos, rendimiento), sin cambiar lo que el usuario ve. Se describe qué se decidió y por qué, no los pasos de implementación. |

**Lo que no va en este documento:** los pasos de implementación (archivos, funciones, cambios en `scripts/`; solo se registran como decisión *Técnica* cuando cambian lo que se promete), fases de implementación ni estimaciones. Si al analizar aparece una, anótala para `alcance`, no aquí.

---

## Regla de salida

Este documento es opcional y no condiciona a las demás fases: en actividades cortas puede no hacerse, y `alcance` o `implementacion` no dependen de su formato. Al terminarlo, ejecuta `npm run actividades`.

Al terminar, dile explícitamente al usuario qué huecos quedaron **Pendientes** y quién debe decidirlos, y que avanzar sin resolverlos es decisión suya.
