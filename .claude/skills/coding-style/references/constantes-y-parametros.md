# Constantes sobre valores literales

Ningún número ni string "mágico" aparece inline en el código. Todo valor con significado de dominio se extrae a una constante nombrada, idealmente en un archivo dedicado.

```js
// ✗ Valor mágico inline
if (documento.status === 3) { ... }
const tipo = '01'

// ✓ Constante nombrada
const ESTADO = { CONCLUIDO: 'CONCLUIDO', CANCELADO: 'CANCELADO', PENDIENTE: 'PENDIENTE' }
if (documento.status === ESTADO.CONCLUIDO) { ... }

// ✓ Archivo dedicado para constantes de dominio
// catalogos/codigos-sat.js
export const CODIGOS_SAT = { PRODUCTO: '01', SERVICIO: '02', OTRO: '43' }
```

**Reglas:**
- Si el valor puede cambiar o aparece más de una vez: extráelo a una constante.
- Si pertenece a un catálogo del negocio (estados, tipos, códigos externos): va en un archivo propio.
- Los nombres de las constantes usan el dominio del negocio, no el tipo de dato.

# Parámetros opcionales como objeto

Cuando una función necesita configuración adicional o parámetros que no siempre se usan, se agrupan en un único parámetro objeto al final, con valor por defecto `{}`. Nunca se usan múltiples parámetros posicionales opcionales.

```js
// ✗ Posicionales opcionales — difícil de leer, frágil de extender
async function procesar(id, transaction, soloValidar, notificar) { ... }

// ✓ Objeto de opciones con destructuring y defaults
async function procesar(id, opciones = {}) {
  const { transaction, soloValidar = false, notificar = true } = opciones
  ...
}

// La llamada es auto-documentada
await procesar(id, { soloValidar: true })
await procesar(id, { transaction, notificar: false })
await procesar(id) // caso base sin opciones
```

**Reglas:**
- Los parámetros requeridos van primero como posicionales normales.
- Los opcionales van siempre en el último parámetro `opciones = {}`.
- Cada opción tiene su propio default al desestructurar, no en la firma.
- Agregar una nueva opción nunca rompe a los callers existentes.
