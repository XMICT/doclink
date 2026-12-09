# Fase `casos-uso`

Genera los casos de prueba de la actividad una vez que todo el código está implementado, para ejecutarlos contra doclink en marcha (servidor de desarrollo) con un `BACKEND_REPO` de prueba. Su producto es `NN-casos-uso.md` en la carpeta de la actividad, que ejecuta el agente `ejecutor-casos-prueba`. Contenido autocontenido de este flujo — no invoca otros skills.

doclink no tiene base de datos ni una API de negocio: sus casos se ejecutan contra el sitio. Lo que se prueba es lo que el sitio entrega — páginas y navegación, negociación de contenido, páginas de referencia OpenAPI con su playground, el chat con IA y los avisos del build.

## Gate

La actividad debe tener su código implementado: su `actividad.md` en `.activities/` con `commits` registrados y, si existe un `NN-alcance.md` en su carpeta, todas sus fases con **Estado: Completada**.

Si el gate falla: aborta y lista textualmente qué falta (fases `Pendiente` o `En progreso`, o una actividad sin commits) e indica que deben completarse con `implementacion` antes de generar casos de prueba.

## Procedimiento

1. Lee `actividad.md` y, si existen, el alcance (`NN-alcance.md`) — en particular el "Resultado esperado" y la tabla de criterios de cada fase, que son la fuente de verdad del comportamiento esperado — y el análisis (`NN-analisis.md`).
2. Revisa el código real entregado (los `commits` de `actividad.md`: `git show --stat <hash>`) para confirmar el comportamiento exacto: rutas, mensajes, avisos del build. Los casos de prueba deben reflejar lo que el código hace, no lo que el alcance planeó — si `implementacion` se apartó del alcance, lo dejó anotado en la sección "Desviaciones" de la fase correspondiente.
3. Define el **entorno de prueba**: un `BACKEND_REPO` de prueba (la carpeta hermana con un `docs/index.json` y los fragmentos `[modulo]/docs/nav.json`, MDX y specs OpenAPI que ejercitan lo entregado) y `.env.local` copiado de `.env.template`. Lista en el documento qué contenido del backend necesita cada caso; si hay que crear fixtures, indícalo en las precondiciones.
4. Por cada comportamiento entregado, cubre al menos:
   - Un escenario de éxito con contenido válido.
   - Los escenarios de error relevantes: contenido inválido que debe producir un aviso o un error del build (`⚠ [enlaces]`, errores del expansor OpenAPI), una ruta inexistente, una petición sin la clave del chat.

## Superficies que se pueden cubrir

| Superficie | Qué se verifica | Cómo se ejecuta |
|---|---|---|
| Páginas y navegación | Que la página existe en la ruta `/docs/...`, aparece en la barra lateral con su título y renderiza su contenido | Petición HTTP al servidor de desarrollo (`npm run dev`, `http://localhost:3000`) |
| Negociación de contenido | Que `<ruta>.md` y `Accept: text/markdown` entregan el Markdown de la página (vía `/llms.mdx/docs/...`), y que `/llms.txt` y `/llms-full.txt` la incluyen | `curl` con y sin la cabecera `Accept` |
| Referencia OpenAPI | Que cada operación de la spec tiene su página, con sus parámetros, cuerpo y respuestas, y que el playground apunta a `API_URL` | Petición a la página y, para el playground, revisión visual en el navegador |
| Chat con IA | Que `POST /api/chat` responde en streaming con `LLM_GATEWAY_API_KEY` y que sin ella falla con un error claro | `curl` contra `/api/chat` |
| Build y avisos | Que `npm run build` termina, y que los avisos y errores esperados aparecen con archivo, línea y corrección sugerida | Salida de `npm run setup` y `npm run build` |

Omite las superficies que la actividad no toca.

## Salida — `NN-casos-uso.md` en la carpeta de la actividad

Cada caso de prueba sigue esta estructura:

```markdown
## Caso de prueba N - [Nombre descriptivo]

**Escenario**
[Qué se está probando, en lenguaje de quien usa o mantiene el sitio: qué página o comportamiento se observa y en qué contexto — nunca el comando, la cabecera ni el HTML literal.]

**Objetivo**
[Qué se valida y por qué importa.]

**Precondiciones**
- [Estado previo requerido: contenido del backend de prueba que debe existir (módulo, página, spec), variables de `.env.local` y si el servidor está en `npm run dev` o ya construido.]
- Ruta(s) o comando(s) involucrado(s): mención breve de la ruta del sitio o del comando que ejecuta esta prueba (ej. `/docs/almacen/flujo`, `npm run build`) — es el único lugar del caso donde se nombra.

**Pasos para realizar la prueba**
1. [Acción en lenguaje llano: quién hace qué — "abrir la página", "pedir la versión en Markdown de la página".]

**Salida esperada**
- [Resultado observable: qué se ve en la página, qué contenido entrega la versión en Markdown, qué aviso aparece en el build y con qué texto.]

**Notas**
[Opcional: limitaciones, casos relacionados.]
```

Reglas:
- Numeración secuencial ("Caso de prueba 1", "Caso de prueba 2"...). El encabezado `## Caso de prueba N` es el único nivel de heading; las subsecciones (Escenario, Objetivo, Precondiciones, Pasos, Salida esperada, Notas) van en **negritas**, nunca como `###`.
- Nombres descriptivos, nunca genéricos ("La versión en Markdown de una página incluye su título", no "Prueba de llms").
- El documento debe poder leerlo quien no conoce el código: el detalle técnico (comandos, cabeceras) vive en las precondiciones y en las notas de ejecución, nunca repetido en Escenario, Pasos o Salida esperada.
- Cada caso de error documenta el resultado esperado (qué aviso o mensaje ve quien mantiene el contenido), con el texto del aviso cuando es parte del contrato del build.
- No se escriben casos para lo que ya cubren las pruebas `node --test` del repositorio: los casos de uso validan el sitio en marcha, no las funciones aisladas.

## Cierre

Al terminar, guárdalo con el siguiente número libre de la carpeta de la actividad y ejecuta `npm run actividades`. Informa al usuario que el documento está listo para ejecutarse con el agente `ejecutor-casos-prueba` (necesita la ruta del documento, cómo levantar doclink y el `BACKEND_REPO` de prueba) y que `implementacion` ya dejó la documentación al cerrar.
