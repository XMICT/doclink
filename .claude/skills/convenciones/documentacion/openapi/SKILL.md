---
name: convenciones/documentacion/openapi
description: Formato del `api/openapi.yaml` y `api/schemas.yaml` de un módulo — estructura base, markers del expander de doclink, respuestas y códigos HTTP reales.
---

OpenAPI estándar con marcadores que resuelve el *expander* de doclink (`scripts/openapi/expander.js` y `model-schema.js`) antes de renderizar. El resultado es OpenAPI puro: lo que el expander no reconoce pasa tal cual a `fumadocs-openapi`. El expander recorre **todo** `components` (`schemas`, `responses`, `parameters`, `requestBodies`…) y `paths`, y elimina la clave `x-enums` del spec expandido.

```yaml
openapi: 3.1.0

info:
  title: [Nombre del sistema] - API de [Nombre del módulo]
  version: "1.0.0"
  description: |
    [Qué hace el módulo, en lenguaje de negocio.]

servers:
  - url: "http://localhost:3095"      # el playground usa la URL de API_URL (.env.local)
    description: Servidor local de desarrollo

components:
  securitySchemes:
    BearerAuth:                    # Capitalizado, nunca "bearerAuth"
      type: http
      scheme: bearer
      bearerFormat: JWT
  schemas:
    RespuestaOk:
      type: object
      properties:
        status: { type: boolean, example: true }
        data:
          description: Datos de respuesta (varía según el endpoint)
    RespuestaError:
      type: object
      properties:
        status: { type: boolean, example: false }
        error:
          oneOf:
            - type: string
            - type: object
  responses:
    Exito:
      description: Operación exitosa
      content: { application/json: { schema: { $ref: "#/components/schemas/RespuestaOk" } } }
    Error400:
      description: Error en los datos enviados
      content: { application/json: { schema: { $ref: "#/components/schemas/RespuestaError" } } }
    Error500:
      description: Error interno del servidor
      content: { application/json: { schema: { $ref: "#/components/schemas/RespuestaError" } } }

security:
  - BearerAuth: []               # Global: nunca security en un endpoint individual

tags:
  - name: [Nombre del módulo]    # operaciones principales: listar, crear, detalle, actualizar, cambios de estado
    description: [...]
  - name: [Tema]                 # uno por área funcional real: Imágenes, Contactos, Folios, Historial, Catálogos…
    description: [...]

paths: {}
```

**Reglas:**

- `components` solo lleva `securitySchemes`, `RespuestaOk`, `RespuestaError` y los `responses` reutilizables.
  **Nunca** schemas de modelos: los genera el expander.
- Cada `tag` corresponde 1:1 con un grupo de la API en el `nav.json` y se nombra por dominio funcional real, nunca con
  agrupaciones genéricas como «Consultas» o «Gestión». Todo tag que use un endpoint está declarado en `tags`.
- Un `operationId` es único en el archivo: es la clave con la que el `nav.json` y los playgrounds enlazan al endpoint.
- Orden de los paths, por tag: listar → crear → detalle → actualizar → cambios de estado; después los temas
  secundarios (listar → detalle → crear → actualizar → eliminar), Historial, Catálogos y sub-recursos.
- La `description` de cada endpoint dice qué hace en términos de negocio, el **Permiso requerido:** `XXXX`
  (descripción) y las reglas que no son obvias.

---

## Markers

**1. Query params desde el modelo** (`in: query` es el valor por defecto)

```yaml
parameters:
  - model: NombreModelo           # el modelName del modelo Sequelize, p. ej. UserNota
    fields: [campo1, campo2, [campoDB, aliasUrl]]   # alias cuando el nombre en la URL difiere del campo; sin `fields` entran todos
    exclude: virtuals             # opcional: "virtuals" o una lista de campos
```

Además de un parámetro por campo, el expander agrega `body_filtro` (filtro avanzado en JSON, con los operadores `eq`, `neq`, `in`, `notIn`, `like`, `notLike`, `gt`, `gte`, `lt`, `lte`, `between`, `is`, `not`).

**2. Path params desde el modelo**

```yaml
parameters:
  - model: NombreModelo
    in: path                      # obligatorio para path params; todos salen `required: true`, sin `body_filtro`
    fields: [uuid]                # /ruta/{uuid}: mismo nombre, sin alias
  - model: NombreModelo
    in: path
    fields: [[uuid, idReg]]       # /ruta/{idReg} cuando el campo es uuid
```

Para params de varias entidades (`/{uuid_req}/{n_ope}`), una entrada por modelo. Sin `in: path` el expander los genera como query params.

**3. Schema de respuesta desde el modelo**

```yaml
data:
  type: model                     # para listas: type: array + items: { type: model, … }
  model: NombreModelo
  include:
    - asociacion                  # asociación completa (el alias en el modelo)
    - model: otraAsociacion
      fields: [id, name, [campoDB, alias]]
  exclude: [campo1, campo2]       # opcional: lista o "virtuals"
  description: ...                # opcional
  example: ...                    # opcional
```

El schema resultante lleva primero los campos propios del modelo y al final las asociaciones de `include`. Una asociación cuyo modelo no se encuentra se omite en silencio.

**4. Un solo campo del modelo.** Un nodo con `model` y un único elemento en `fields`, sin `type`, se reemplaza por el schema de ese campo (`{ type: string }` si el campo no existe).

```yaml
schema:
  model: NombreModelo
  fields: [estatus]
```

**5. Payload desde el validador del backend.** Una cadena en `schema` es la ruta, relativa al directorio del `openapi.yaml`, a un archivo del backend que el worker carga con `require()`; el expander acepta validadores AJV (se toma el JSON Schema tal cual) y Joi (se llama a `.describe()` y se convierte):

```yaml
requestBody:
  required: true
  content:
    application/json:
      schema: "../../schemas/createPayload.js"                 # AJV
      # schema: "../../schemas/CrearUserNota.joi.validator.js" # Joi
```

Para un submódulo: `"../../../nombre_submodulo/schemas/createPayload.js"`.

**6. Schema compartido y `$ref` externos.** Un `type: model` que se repite 3 o más veces va a `schemas.yaml` (en la misma carpeta) y se referencia con `$ref: "./schemas.yaml#/NombreSchema"`. Con 1 o 2 apariciones, va en línea (la cifra es convención de redacción). Un `$ref` externo, de cualquier sección de `components` o de `paths`, lo expande el pipeline; los `$ref` locales (`#/components/...`) se dejan como están. Un `$ref` externo sin expandir haría que el build falle con `ENOENT` («Failed to resolve input»).

```yaml
# schemas.yaml
NombreSchema:
  type: model
  model: NombreModelo
  include:
    - model: asociacion
      fields: [id, name]
```

**Revisión de cada marcador** (el pipeline no la hace del todo: un campo inexistente en `fields` se descarta en silencio, y un modelo inexistente en `type: model` o `parameters` hace fallar la expansión de ese módulo, que queda `failed` en el reporte del setup): el modelo existe en el backend (su `modelName`) y cada campo de `fields` está en ese modelo o es el alias de una asociación suya.

Los marcadores que doclink resuelve hoy son: `type: model`, `parameters` con `model` (query o path), el campo único `{ model, fields: [x] }`, `schema` con la ruta de un payload y los `$ref` externos. `scripts/CLAUDE.md` los documenta como «Marcador 1–3» más los `$ref` externos. Si el contrato necesita un marcador nuevo, se agrega primero en `expander.js` (ver «Cómo extender» ahí) y después aquí.

---

## Respuestas y códigos HTTP

doclink no impone qué códigos se documentan: muestra lo que el `openapi.yaml` declara. La regla de redacción es que se documentan los códigos que el backend **realmente** responde, no los convencionales, y que cada respuesta de error lleva en su `description` el motivo con que ocurre, no solo el código. La envoltura de las respuestas (`{ status: true, data }` en éxito, `{ status: false, error }` en error) y el mapeo de errores a códigos los define el backend; se lee de su código antes de documentar y se declara en `components.responses` (`Exito`, `Error400`, `Error500`…) para reutilizarlas.

Si un permiso ausente no responde `403` sino otra cosa (por ejemplo, un listado vacío), se documenta así: quien consume la API necesita saberlo.

---

## Ejemplo de path

```yaml
paths:
  /modulo:
    post:
      operationId: crearRegistro
      summary: Crear [registro]
      description: |
        [Qué hace, en lenguaje de negocio.]

        **Permiso requerido:** `2702` (Permiso para crear registros)
      tags: [Nombre del módulo]
      requestBody:
        required: true
        content:
          application/json:
            schema: "../../schemas/CrearRegistro.joi.validator.js"
      responses:
        "201":
          description: Registro creado
          content:
            application/json:
              schema:
                type: object
                properties:
                  status: { type: boolean, example: true }
                  data:
                    type: model
                    model: NombreModelo
                    include:
                      - model: empresa
                        fields: [id, name]
        "400":
          description: Los datos enviados no son válidos
          content: { application/json: { schema: { $ref: "#/components/schemas/RespuestaError" } } }
        "409":
          description: Ya existe un registro con el mismo nombre en la empresa
          content: { application/json: { schema: { $ref: "#/components/schemas/RespuestaError" } } }
```
