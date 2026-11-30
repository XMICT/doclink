# Nomenclatura

## Convenciones por tipo

| Elemento | Convención | Ejemplo |
|---|---|---|
| Variables y parámetros | camelCase | `polizaReversion`, `isLoading`, `datosFactura` |
| Funciones y métodos | camelCase, verbo al inicio | `obtenerEmpresa()`, `calcularTotal()`, `handleSubmit()` |
| Clases, componentes | PascalCase | `PolizaService`, `FacturasList`, `TableroPolizasUseCase` |
| Constantes / enums | SCREAMING_SNAKE_CASE | `E_CONCLUIDO`, `MAX_REINTENTOS`, `TIPOS_POLIZA` |
| Campos de BD y parámetros de API | snake_case | `id_empresa`, `fh_pago`, `folio_fiscal` |
| Métodos privados de clase | prefijo `#` | `#buildResumen()`, `#validarPeriodo()` |
| Archivos de servicios | PascalCase + sufijo descriptivo | `ContpaqService.js`, `FechaUtils.js` |
| Archivos de use cases | PascalCase + `UseCase` | `ImportarPresupuestosUseCase.js` |
| Componentes de UI | PascalCase | `FacturasTable.jsx`, `DateRangePicker.vue` |

## Nombres que se explican solos

El nombre debe comunicar exactamente qué es o qué hace, sin necesidad de leer el cuerpo.

```js
// ✓ El nombre dice todo
async function getEmpresasSucursalesAccesiblesPorUsuario(userId) { ... }
const polizasConErrorEnGeneracion = polizas.filter(p => p.tieneError())

// ✗ Requiere leer el código para entender
async function getData(id) { ... }
const filtered = polizas.filter(p => p.status === 3)
```

## Idioma del nombre según el contexto

- **Dominio de negocio → español:** nombres de entidades, campos, variables del negocio: `poliza`, `sucursal`, `folio`, `id_cxp`.
- **Infraestructura y patrones → inglés:** capas, patrones, métodos genéricos: `execute()`, `findAll()`, `UseCase`, `Service`, `handleSubmit`.
- **Mensajes al usuario → español:** siempre, sin excepción.
