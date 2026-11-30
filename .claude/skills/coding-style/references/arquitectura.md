# Arquitectura y organización

## Separación por capas

El código siempre está dividido en capas con responsabilidades claras. Cada capa solo conoce a la inmediatamente inferior. En backend y frontend el nombre de las capas cambia, pero el concepto es el mismo.

**Backend:**
```
Entrada (Router/Controller) → Lógica de negocio (UseCase/Service) → Acceso a datos (Model/Repository)
```

**Frontend:**
```
Vista (Component/Page) → Lógica de UI (Hook/Composable) → Acceso a datos (Service/Store)
```

La regla es siempre la misma: **la vista no habla directamente con la fuente de datos**.

```js
// ✓ El componente delega al hook, el hook al servicio
function FacturasList() {
    const { facturas, isLoading } = useFacturas()
    return <List items={facturas} loading={isLoading} />
}

// ✗ El componente hace la llamada directamente
function FacturasList() {
    const [facturas, setFacturas] = useState([])
    useEffect(() => {
        fetch('/api/facturas').then(r => r.json()).then(setFacturas)
    }, [])
}
```

## Un archivo, una responsabilidad

Cada archivo tiene un único propósito. Si un archivo hace dos cosas distintas, se parte en dos. Los nombres de los archivos reflejan exactamente qué contienen.

```
ObtenerReporteBalanzaUseCase.js   ← un use case
ContpaqService.js                 ← un servicio externo
parseBodyFiltro.js                ← una utilidad
useFacturas.js                    ← un hook
```

## Punto de entrada único por módulo

Cuando un módulo tiene varios archivos, se expone a través de un `index.js`. Quien consume el módulo nunca necesita saber cómo está organizado internamente.

```js
// ✓ El consumidor importa del módulo, no del archivo interno
import { formatearFecha, diferenciaEnDias } from '@/utils/fecha'

// ✗ Acoplado a la estructura interna
import { formatearFecha } from '@/utils/fecha/formatters/date'
import { diferenciaEnDias } from '@/utils/fecha/calculators/diff'
```

## Clases base para comportamiento compartido

Cuando varios módulos o modelos comparten el mismo comportamiento, se extrae a una clase base. Los hijos solo sobreescriben lo que difiere.

```js
class BaseUseCase {
    static get models() {
        return require('../models').sequelize.models
    }
}

class ObtenerBalanzaUseCase extends BaseUseCase {
    static async execute(params) {
        const { CuContable } = this.models
        // ...
    }
}
```
