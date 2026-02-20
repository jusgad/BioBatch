# Manual de Usuario - BioBatch

Bienvenido al sistema **BioBatch**, una plataforma integral para la gestión de producción farmacéutica y cosmética diseñada para cumplir con los más altos estándares de calidad (GxP) e integridad de datos (ALCOA+).

## 1. Introducción y Conceptos Clave

### ¿Qué es este sistema?
Es una herramienta que digitaliza y controla los procesos de inventario (WMS), producción (MES) y calidad (LIMS), eliminando el uso de papel y asegurando que cada paso crítico sea registrado de manera segura.

### Principios de Integridad de Datos (ALCOA+)
Cada acción que realice en el sistema queda registrada en un "Rastro de Auditoría" (Audit Trail).
-   **No comparta su contraseña**: Usted es responsable de todas las acciones realizadas bajo su usuario.
-   **Firmas Electrónicas**: Tienen la misma validez legal que su firma manuscrita. Úselas responsablemente.

---

## 2. Acceso al Sistema

1.  Ingrese a la dirección web proporcionada por IT (ej. `http://plant-intranet`).
2.  Introduzca su **Usuario** y **Contraseña**.
3.  Si es su primer acceso, el sistema le solicitará cambiar su contraseña.

### Roles de Usuario
-   **Operario**: Acceso a ejecución de órdenes de producción y pesaje.
-   **Almacenista**: Acceso a recepción de materiales y movimientos de inventario.
-   **Supervisor/QA**: Acceso a liberación de lotes, aprobación de fórmulas y revisión de logs.

---

## 3. Módulo de Inventario (WMS)

### Recepción de Materiales
1.  Navegue a **Inventario > Recepción**.
2.  Escanee o ingrese el código de la Orden de Compra.
3.  Verifique los materiales físicos contra la lista en pantalla.
4.  Ingrese la cantidad recibida y el **Lote del Proveedor**.
5.  El sistema generará una etiqueta con un código QR (LPN).
    -   *Nota*: Todo material ingresa automáticamente en estado de **CUARENTENA** (Amarillo).

---

## 4. Módulo de Producción (MES)

### Ejecución de una Orden de Producción
1.  Navegue a **Producción > Órdenes Asignadas**.
2.  Seleccione la orden correspondiente (ej. `PO-2024-001`).
3.  Revise la Fórmula Maestra y las instrucciones de seguridad.

### Asistente de Pesaje (Weighing Gauge)
Esta es la tarea más crítica. El sistema le guiará paso a paso:
1.  Escanee el código del equipo (Balanza) y el material a pesar.
    -   *Bloqueo*: Si la balanza está vencida o el material no está APROBADO, el sistema **no le permitirá continuar**.
2.  Coloque el material en la balanza.
3.  Observe el indicador en pantalla:
    -   🟡 **Amarillo**: Falta material.
    -   🔴 **Rojo**: Exceso de material.
    -   🟢 **Verde**: Peso correcto.
4.  Solo cuando el indicador esté en **VERDE**, se habilitará el botón **CONFIRMAR PESO**.

### Firma Electrónica
Al finalizar pasos críticos (como un pesaje o cierre de lote), aparecerá una ventana emergente:
1.  Verifique la acción que está por firmar.
2.  Ingrese nuevamente su **Contraseña**.
3.  Seleccione el motivo:
    -   **Autoría**: "Yo realicé esta acción".
    -   **Verificación**: "Yo verifiqué que esto se hiciera correctamente".

---

## 5. Módulo de Calidad (LIMS)

### Liberación de Lotes
(Solo usuarios QA)
1.  Navegue a **Calidad > Análisis de Lotes**.
2.  Revise los resultados de laboratorio.
3.  Si todo cumple especificaciones, cambie el estado a **APROBADO**.
    -   Esto habilitará automáticamente el uso de este lote en Producción.

---

## 6. Solución de Problemas (Troubleshooting)

**Error: "Material en Cuarentena"**
-   Causa: Intenta usar un lote que aún no ha sido liberado por Calidad.
-   Solución: Contacte al departamento de Calidad. No puede forzar el uso.

**Error: "Equipo Fuera de Calibración"**
-   Causa: La fecha de calibración de la balanza ha vencido.
-   Solución: Use otra balanza validada o solicite mantenimiento inmediato.

**Error: "Firma Inválida"**
-   Causa: Contraseña incorrecta.
-   Solución: Verifique sus credenciales. Tras 3 intentos fallidos, su usuario se bloqueará.

---

**Soporte Técnico**: Extensión 5555 o `soporte@biopharma-plant.com`
