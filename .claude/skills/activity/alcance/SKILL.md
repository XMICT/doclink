# Fase `alcance` (opcional)

Traduce el requerimiento (su `actividad.md`) y el análisis, si existe, a fases técnicas concretas. Aterriza el *qué* a nivel de pipeline de `scripts/`, módulos de `src/modules/`, rutas de `src/app/` y formatos que consume del backend — nunca al *cómo* se escribe el código, eso lo decide `convenciones/codigo` durante `implementacion`. Una actividad pequeña puede saltarse esta fase e ir directo a `implementacion`. El documento resultante (`NN-alcance.md` en la carpeta de la actividad) es la **fuente para implementar**.

En este punto se asume que ya no surge nada distinto a lo decidido: el alcance **no estima tiempos, no registra hallazgos, no abre puntos a clarificar y no repite el contexto de las actividades relacionadas** (ese contexto vive en el análisis y en las relaciones de `actividad.md`). Lo único que se escribe en él después de redactado es el seguimiento que deja `implementacion` en cada fase: **Estado**, **Commit** y, si las hay, **Desviaciones**. Si al redactarlo aparece una duda de comportamiento, se resuelve con el usuario antes de escribirla (retomando `analisis`), no se archiva en el documento.

La estructura del documento está en [`plantilla-alcance.md`](plantilla-alcance.md). Léela con Read antes de redactar y síguela al pie de la letra.

## Gate

La actividad `DL-xxx-xx` debe existir en `.activities/` con `titulo` y descripción claros (si `.activities/` no existe, basta el texto del requerimiento que da el usuario). **El análisis no es requisito**: un `NN-analisis.md` en su carpeta es un insumo opcional y el alcance puede definirse sin que se haya hecho.

Si el análisis **existe**, no debe tener huecos con resolución **Pendiente** ni decisiones abiertas (ver su sección "Huecos encontrados"): una decisión abierta no debe traducirse a fases técnicas.

Si el gate falla:
- Si la actividad no existe o su descripción no alcanza → aborta e indica completar el requerimiento primero (en `actividad.md`).
- Si el análisis existente tiene puntos sin resolver → aborta, lista textualmente cada punto pendiente e indica que deben resolverse (retomando `analisis`) antes de continuar.

No generes ni actualices el `NN-alcance.md` si el gate falla.

## Procedimiento

1. Lee `actividad.md` (`titulo`, descripción, `nota` y `relaciones`). Si existe un `NN-analisis.md` en su carpeta, léelo también (decisiones tomadas, modificaciones al requerimiento) y prevalece sobre el requerimiento donde lo modifique.
2. **Verifica el código real** de lo que el trabajo toca (el pipeline de `scripts/`, los servicios, componentes y plugins de `src/modules/`, las rutas de `src/app/` y, si el requerimiento depende de un formato del backend, el contenido de `../<BACKEND_REPO>/docs/`) y deja el resultado en "Punto de partida". El alcance se escribe contra lo que el código hace hoy, no contra lo que los documentos suponen. Donde el código contradiga al análisis o al requerimiento en un dato verificable, el alcance usa el dato del código y solo lo refleja en la columna "Consecuencia" de esa tabla, sin abrir una discusión.
3. Divide el trabajo en **fases**: cada fase es un incremento implementable y verificable por sí solo, no una capa técnica aislada. Una fase agrupa todo lo que necesita para poder probarse de forma independiente (ej. "el marcador nuevo se expande en el pipeline", "la página renderiza el componente nuevo", "la ruta responde en Markdown"). Si el orden de construcción difiere del numérico, divide la fase (`4A`, `4B`) y explica el orden con un diagrama bajo la tabla de fases de la Introducción.
4. **Ordena y enlaza las fases:** cada fase declara qué entrega y de cuál depende. La tabla de la Introducción y el encabezado de cada fase deben coincidir. Una fase no puede depender de otra que se construye después.
5. Redacta cada fase con el **mismo esqueleto**, separando lo esperado de su implementación:
   - **Encabezado:** `Entrega`, `Depende de`, `Estado` (`Pendiente` al generarse) y `Commit` (`—` al generarse; lo llena `implementacion`).
   - **Resultado esperado** — lo verificable sin mirar cómo está construido:
     - **Contrato** *(si aplica)*: el formato que doclink consume o expone cuando cambia — el marcador o la opción de `nav.json`/OpenAPI/MDX que el backend escribe (ver `convenciones/documentacion`), o la petición y respuesta de una ruta como `/api/chat`. Es un contrato externo, no una decisión interna.
     - **Pruebas y criterios de aceptación:** una sola tabla; cada criterio es una condición verificable, indica a qué funcionalidad pertenece y cómo se prueba (`node --test`, `npm run types:check`, `npm run build` sobre un `BACKEND_REPO` de prueba, o verificación manual en `npm run dev`). Sin código de prueba.
   - **Implementación** — cómo se construye:
     - **Contexto** *(si aplica)*: lo que ya existe y se reutiliza. La ubicación de lo que se toca vive en la "Estructura de alto nivel" de Arquitectura (carpetas de `scripts/` o de `src/`, no archivos con su contenido), marcada por fase. Los nombres de archivos y clases son **propuestos**: `implementacion` los ajusta según `convenciones/codigo`.
     - **Funcionalidades:** una fase puede agrupar varias. Una funcionalidad es una **capacidad que se explica de punta a punta recorriendo las capas** (ej. un marcador custom desde su expansión en el pipeline hasta su render); las piezas transversales (una utilidad de `shared/`, un servicio común) son su propia funcionalidad si varias de la fase dependen de ellas. Si la fase tiene una sola, se omite el encabezado de funcionalidad. Numéralas `Funcionalidad N.M`; el mismo nombre se usa en el Contrato y en la tabla de criterios.
     - **Capas** (solo las que la funcionalidad toca, en este orden): **Pipeline de `scripts/`** (resolución de nav, symlinks, expansión OpenAPI y su caché, avisos y errores del build), **Servicios** (`src/modules/*/services/`: lógica y acceso a datos del servidor), **Componentes y cliente** (`components/`, `context/`, `hooks/` y estilos), **Rutas** (`src/app/`: página, route handler o layout, siempre delgados, y `src/proxy.ts` si cambia la negociación de contenido). En todas, prosa o listas: nunca clases, funciones ni pseudocódigo.
6. Cierra con "Entregables transversales" según la plantilla.

**Por qué no se incluye código:** `convenciones/arquitectura` y `convenciones/codigo` ya definen dónde va cada tipo de archivo y cómo debe verse en este proyecto. Duplicar esas decisiones aquí generaría dos fuentes de verdad que pueden desincronizarse.

## Salida — `NN-alcance.md` en la carpeta de la actividad

Se genera con la estructura de [`plantilla-alcance.md`](plantilla-alcance.md). Resumen del orden:

1. Introducción (con la tabla de fases: qué entrega y de cuál depende)
2. Glosario *(si aplica)*
3. Punto de partida: lo que el código hace hoy
4. Arquitectura: módulos afectados · estructura de alto nivel · mapa de rutas *(si aplica)* · convenciones transversales *(si aplica)* · cambios en formatos del backend y en variables de entorno
5. Fases, todas con el mismo esqueleto: Resultado esperado (contrato, pruebas y criterios) → Implementación (contexto; funcionalidades por capas)
6. Entregables transversales

## Regla de salida

`implementacion` no puede ejecutarse si el análisis existente tiene puntos sin resolver. El alcance no lleva puntos a clarificar: si al terminar quedó una duda abierta, resuélvela con el usuario antes de dar el alcance por concluido. Al concluirlo, guárdalo con el siguiente número libre de la carpeta y ejecuta `npm run actividades`.
