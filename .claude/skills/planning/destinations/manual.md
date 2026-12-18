# Destino `manual`

El backlog no vive en ninguna herramienta conectada: cada fase **entrega el elemento completo en la conversación** y el usuario lo copia donde quiera (Linear, un documento, una nota). Es el destino por defecto y el respaldo cuando otro destino no está disponible.

No usa ninguna integración ni escribe archivos: `git status` queda limpio.

## Operaciones

| Operación | Cómo se hace |
|---|---|
| **Crear** un elemento | Mostrar el elemento completo en un bloque Markdown listo para copiar. No hay nada que confirmar contra un sistema externo: el "sí" del usuario es que el texto está bien |
| **Leer** elementos | No hay nada que leer. Pedir al usuario que pegue el elemento o el backlog (o que indique la ruta de un archivo suyo), y trabajar con eso |
| **Editar o mover** | Mostrar el elemento **completo y actualizado**, con una línea que diga qué cambió y la estructura nueva (estado, prioridad, grupo) |
| **Enlazar** con otro elemento | Escribir la referencia (título o clave que el usuario use) en el campo "Depende de" o en el cuerpo |
| **Enlazar con una tarea** | Al arrancar la tarea en `task`, el usuario pega la referencia del elemento; se guarda en `origen` cuando ese campo exista (DL-030-02) |

## Estructura de un elemento

El mismo contenido que otros destinos, en Markdown:

- **Idea**: los campos de `ideas/SKILL.md` (paso 5).
- **Requerimiento**: [`requirement/template.md`](../requirement/template.md), con sus tareas candidatas.
- **Estado en el backlog**: línea `**Estado:** <Idea · Requerimiento · Lista · En curso · En revisión · En release · Liberada · Descartada>` al inicio del elemento, más `**Prioridad:**` y `**Grupo:** Ahora · Siguiente · Después` cuando ya se priorizó.

| Estado | Significado |
|---|---|
| Idea | Capturada, sin definir |
| Requerimiento | Definido, con tareas candidatas |
| Lista | Candidata sin dependencias ni preguntas bloqueantes |
| En curso → Liberada | Siguen a la tarea en `.tasks/` y git; el usuario los actualiza o los pide a `planning` |
| Descartada | Rechazada, con su motivo |

## Reglas

- Cada respuesta con un elemento nuevo o cambiado lo entrega **completo**; no remite a una versión anterior de la conversación.
- Antes de cerrar una fase, recuerda al usuario que el elemento **solo existe en la conversación** hasta que lo copie.
