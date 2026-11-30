# Estilo de código

## Desestructurar al inicio

Los parámetros y las propiedades de objetos se extraen al inicio de la función, no en el momento de usarse. Esto hace visible de un vistazo qué datos usa la función.

```js
// ✓ Todo lo que se usa está declarado arriba
function procesarPago({ importe, moneda, id_proveedor, referencia = null }) {
    // ...
}

// En controladores, toda la extracción del request en la primera línea
const { user: { userId }, params: { id_empresa }, body: { id_sucursal, restablecer = 0 } } = req
```

## Early return para reducir anidamiento

En lugar de envolver todo en un `if`, se retorna o lanza al detectar la condición inválida. El código "feliz" queda al mismo nivel de indentación, sin anidarse.

```js
// ✓ Early return — el flujo principal queda limpio
async function procesarDocumento(documento) {
    if (!documento.id_poliza) return
    if (!documento.estaActivo()) throw 'El documento no está activo'

    // flujo principal sin anidamiento
    const poliza = await Poliza.findByPk(documento.id_poliza)
    await poliza.concluir()
}

// ✗ Todo anidado
async function procesarDocumento(documento) {
    if (documento.id_poliza) {
        if (documento.estaActivo()) {
            const poliza = await Poliza.findByPk(documento.id_poliza)
            await poliza.concluir()
        } else {
            throw 'El documento no está activo'
        }
    }
}
```

## Operadores modernos

Se usan los operadores del lenguaje que simplifican el código. No se reinventa con condicionales lo que ya existe.

```js
// Nullish coalescing — fallback solo cuando es null/undefined
const nombre = usuario.nombre ?? 'Sin nombre'

// Nullish assignment — asigna solo si no existe
datos.operaciones ??= obtenerOperacionesPorDefecto()

// Optional chaining — acceso seguro a métodos opcionales
const tipo = await documento.getTipoCliente?.() || null

// Spread condicional en objetos
const where = {
    activo: true,
    ...(id_sucursal ? { id_sucursal } : {}),
}
```

## Estructuras de datos adecuadas

Se elige la estructura según el caso de uso, no por costumbre.

```js
// Set para existencia rápida (O(1))
const idsVistos = new Set()
const noRepetidos = items.filter(item => {
    if (idsVistos.has(item.id)) return false
    idsVistos.add(item.id)
    return true
})

// Map cuando necesitas clave → valor asociado
const porEmpresa = new Map()
for (const poliza of polizas) {
    if (!porEmpresa.has(poliza.id_empresa)) porEmpresa.set(poliza.id_empresa, [])
    porEmpresa.get(poliza.id_empresa).push(poliza)
}
```

## Encadenamiento de transformaciones

Para transformar colecciones se encadenan `map`, `filter`, `reduce` en lugar de usar loops imperativos con variables acumuladoras.

```js
// ✓ Declarativo — describe qué se quiere
const modulosActivos = Object.fromEntries(
    Object.keys(SYSTEM_MODULES)
        .filter(key => SYSTEM_MODULES[key].activo)
        .map(key => [key, SYSTEM_MODULES[key].descripcion.toUpperCase()])
)

// ✗ Imperativo — describe cómo hacerlo paso a paso
const modulosActivos = {}
for (const key of Object.keys(SYSTEM_MODULES)) {
    if (SYSTEM_MODULES[key].activo) {
        modulosActivos[key] = SYSTEM_MODULES[key].descripcion.toUpperCase()
    }
}
```
