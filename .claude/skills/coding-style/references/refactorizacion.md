# Refactorización

## Extraer cuando crece o se repite

Cuando un bloque de código crece demasiado o aparece en más de un lugar con el mismo propósito, se extrae a su propio archivo o función. El módulo original solo lo importa.

```js
// Antes: parseBodyFiltro vivía dentro del middleware
// Después de crecer: se movió a common/utils/parseBodyFiltro.js
// El middleware ahora solo lo importa
const { parseBodyFiltro } = require('../utils/parseBodyFiltro')
```

## Eliminar variables intermedias innecesarias

Si se pueden eliminar variables temporales sin perder legibilidad, se eliminan. Si no, se dejan pero con nombres que justifiquen su existencia.

```js
// ✓ Sin variable intermedia innecesaria
return polizas
    .filter(p => p.estaActiva())
    .map(p => p.getResumen())

// ✗ Variable que solo existe para hacer el return
const polizasActivas = polizas.filter(p => p.estaActiva())
const resumenes = polizasActivas.map(p => p.getResumen())
return resumenes
```

## Adaptar en lugar de crear

Antes de crear una nueva función o clase, se evalúa si la existente puede recibir un parámetro adicional para cubrir el nuevo caso.

```js
// ✓ Se extiende la función existente con un parámetro opcional
async function generarPoliza(documento, opciones = {}) {
    const { soloRegistrar = false } = opciones
    // ...
}

// ✗ Se duplica la función con una ligera variación
async function generarPolizaSinConcluir(documento) { ... }  // casi igual que la original
```

## Simplificar condicionales con `Promise.all`

Cuando hay múltiples `if/else` para manejar variantes de la misma operación asíncrona, se reemplaza con `Promise.all` y lógica posterior.

```js
// ✓ Ambas queries corren en paralelo, la lógica posterior decide
const [gastos, compras] = await Promise.all([
    Gasto.findAll({ where: { uuid_cxp } }),
    Compra.findAll({ where: { uuid_cxp } }),
])
const operaciones = [...gastos, ...compras].sort((a, b) => a.getFecha() - b.getFecha())

// ✗ Secuencial con if/else para algo que podría ser paralelo
let operaciones
const gastos = await Gasto.findAll({ where: { uuid_cxp } })
if (gastos.length > 0) {
    operaciones = gastos
} else {
    operaciones = await Compra.findAll({ where: { uuid_cxp } })
}
```

## Un método puede cambiar su valor de retorno

Si los callers necesitan el resultado de una operación, el método cambia de `void` a retornar la entidad. No se crean métodos paralelos solo para obtener algo que ya se generó.

```js
// ✓ El método retorna lo que creó — los callers que no lo necesitan lo ignoran
static async cancel(params, options) {
    // ...
    const poliza = await Poliza.cancelaPoliza(action.id_poliza, id_user, { transaction })
    return poliza   // antes era void
}
```

## No abstracciones por anticipado

Si el nuevo código solo filtra por una condición simple, se escribe simple. No se propone una clase base, un patrón genérico o un helper solo porque "podría reutilizarse en el futuro".
