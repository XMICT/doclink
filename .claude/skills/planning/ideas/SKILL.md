# Fase `ideas` — Captura

Convierte algo que duele o que se podría mejorar en un elemento **Idea** claro, sin comprometerse a hacerlo. Es una conversación entre dos personas frente a un pizarrón, no un formulario: haz una pregunta a la vez y empuja el pensamiento más lejos de lo que llegaría el usuario solo.

La idea puede venir de una conversación, del aviso de un build, de un pendiente que dejó una tarea o de un documento de `.tasks/`. **Captúrala tal cual la dijeron** antes de interpretarla.

## Precondición

Sin requisitos. Si el usuario ya trae una idea madura (problema, a quién y evidencia), salta a la sesión paso 5 y regístrala.

## Sesión

### 1. Enmarcar

Una pregunta para fijar el terreno: ¿qué se explora y por qué ahora? Anota lo que ya se sabe y las restricciones. Si hay algo parecido en el repositorio, búscalo antes de seguir:

- `npm run tasks -- --todas` y `.tasks/` para ver si una tarea ya lo resolvió, lo descartó o lo dejó como pendiente.
- El destino, si permite buscar elementos (ver `destinations/`).

Si ya existe, dilo y pregunta si se amplía ese elemento en lugar de crear otro. Si fue **descartada antes**, cita el motivo.

### 2. Explorar el problema, antes que la solución

Una idea suele llegar como solución ("agregar un botón…"). Reconstruye la necesidad detrás:

- ¿**Quién** tiene el problema (quien lee la documentación, quien escribe en el backend, quien mantiene doclink) y **qué hace hoy** al respecto?
- ¿**Qué pasa si no se hace nada**? ¿Quién sufre y cómo?
- ¿Es un síntoma o la causa? Pregunta "¿por qué?" hasta llegar a algo estructural.
- ¿Es un problema de conocimiento, de capacidad o de motivación?

Antes de proponer soluciones, pregunta qué otras formas habría de resolver la misma necesidad; si el usuario solo trae una, ayúdalo a ver al menos dos o tres más, incluida una que **quite** algo en vez de agregarlo.

### 3. Cuestionar

Sé franco y propón tu postura ("yo iría por B porque…"); no te limites a validar.

- Lista los **supuestos** de los que depende la idea, dichos y no dichos, cada uno con la evidencia que lo respalda. Marca el más riesgoso: el que, si falla, tira la idea.
- Sugiere la forma más barata de comprobarlo antes de construir nada.
- Nombra el patrón cuando lo veas: *solución antes que problema*, *paridad con otra herramienta*, *"no se puede por X"* en plena exploración, *idea única*.
- Si nadie sabe la respuesta, la pregunta es de investigación y no de lluvia de ideas: dilo y anota qué hay que averiguar.

### 4. Converger

Agrupa lo surgido, descarta lo que el usuario descarte y deja 1–3 direcciones con su mayor incógnita. No mates ideas por comité: si una emociona al usuario, se explora aunque sea arriesgada. Esto es captura, no decisión.

### 5. Registrar

Arma el elemento **Idea** con estos campos:

| Campo | Contenido |
|---|---|
| **Título** | Escenario desde la perspectiva del usuario, como el título de un commit: sin términos técnicos y de menos de 50 caracteres, sin abusar de preposiciones (ver `conventions/git/commits`) |
| **Qué duele** | El problema en 2–3 frases, no la solución |
| **A quién** | Quién lo sufre: lector de la documentación, autor del backend o mantenedor |
| **Evidencia** | Lo que se vio: archivo, aviso del build, `DL-xxx-xx`, commit o ruta. Si es opinión, dilo |
| **Supuestos** | Lo que debe ser cierto, con el más riesgoso marcado |
| **Tipo y módulos sugeridos** | Un tipo (`feature`, `bug`, `improvement`, `refactor`) y uno o varios módulos (`navigation`, `openapi`, `playground`, `pipeline`, `ai-chat`, `workflow`) |
| **Origen** | De dónde salió: conversación, aviso, tarea, documento (con ruta y commit) |
| **Qué quedó fuera** | Ideas interesantes que se dejaron para otro momento, y por qué |

Muestra el elemento completo y, con la confirmación del usuario, entrégalo o créalo según el destino activo (`destinations/`).

## Salida

El elemento **Idea** registrado. Ofrece la fase `requirement` para definirlo.

## No hacer

- No volcar una lista de ideas y entregarla: la sesión es una conversación.
- No evaluar viabilidad mientras se abren opciones.
- No prometer que la idea se construirá: capturar no compromete.
