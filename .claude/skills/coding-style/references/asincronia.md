# Operaciones asíncronas

## Paralelo siempre que sea posible

Cuando dos o más operaciones son independientes entre sí, se ejecutan en paralelo. No se espera una para empezar la siguiente si no hay dependencia.

```js
// ✓ Las tres queries corren al mismo tiempo
const [empresas, sucursales, usuarios] = await Promise.all([
    Empresa.findAll(),
    Sucursal.findAll({ where: { activo: true } }),
    Usuario.findAll({ where: { id_empresa } }),
])

// ✗ Secuencial sin necesidad — el total tarda 3× más
const empresas   = await Empresa.findAll()
const sucursales = await Sucursal.findAll({ where: { activo: true } })
const usuarios   = await Usuario.findAll({ where: { id_empresa } })
```

## Caché lazy para valores costosos

Los valores que requieren computación o I/O costosa y no cambian en tiempo de ejecución se cachean la primera vez que se calculan.

```js
let _cache = null

function obtenerModulosPorId() {
    if (_cache) return _cache
    _cache = construirMapaDeModulos()
    Object.freeze(_cache)   // inmutable después de construirse
    return _cache
}
```

# async/await siempre

Se usa `async/await` en todo el código asíncrono. Las cadenas `.then()` no se usan para lógica de negocio.

```js
// ✗ Cadena .then()
function obtenerDatos(id) {
  return repositorio.findById(id)
    .then(item => transformar(item))
    .then(item => guardar(item))
    .catch(err => manejarError(err))
}

// ✓ async/await
async function obtenerDatos(id) {
  const item = await repositorio.findById(id)
  const transformado = await transformar(item)
  return guardar(transformado)
}
```

**Por qué:** `async/await` mantiene el flujo legible como código síncrono, hace el manejo de errores con `try/catch` coherente con el resto del código, y elimina el anidamiento que acumula las cadenas `.then()`.
