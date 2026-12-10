---
id: DL-022
titulo: Los marcadores custom se expanden en todas las secciones de components
---

expandSpec recorría solo components.schemas; ahora recorre todo components (parameters, requestBodies, responses…). Se versiona la huella de la caché para invalidar las expansiones anteriores.
