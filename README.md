# BioBatch - Sistema de Gestión Industrial GxP

Este proyecto es una solución integral MES/LIMS diseñada para cumplir con regulaciones estrictas de la industria farmacéutica y cosmética (GAMP5, FDA 21 CFR Part 11) y asegurar la integridad de datos bajo los principios ALCOA+.

## 📋 Módulos Principales

El sistema integra los siguientes módulos críticos:

-   **WMS (Inventario)**: Gestión de recepción, control de lotes, estados de calidad (Cuarentena/Aprobado/Rechazado) y trazabilidad completa.
-   **MES (Producción)**: Gestión de Fórmulas Maestras, Órdenes de Producción, Pesaje Guiado y Expediente de Lote Electrónico (eBMR).
-   **LIMS (Calidad)**: Gestión de análisis, muestreo y liberación de lotes integrado en el flujo productivo.
-   **Core (Cumplimiento)**: 
    -   **Audit Trail Inmutable**: Registro detallado de cada cambio (Quién, Cuándo, Qué, Por qué).
    -   **Firma Electrónica**: Autenticación doble para acciones críticas conforme a 21 CFR Part 11.

## 🏗️ Arquitectura Técnica

El sistema utiliza una arquitectura contenerizada orquestada por Docker Compose:

-   **Backend**: Python 3.11 + Django 5.0 (Django Rest Framework).
-   **Frontend**: React 18 + TypeScript (Vite) con componentes de UI industrial.
-   **Base de Datos**: PostgreSQL 16.
-   **Infraestructura**: Nginx como Reverse Proxy y servidor estático.

## 🚀 Instalación y Despliegue

### Requisitos Previos
-   [Docker](https://www.docker.com/) y Docker Compose instalados.
-   Git.

### Pasos de Instalación

1.  **Clonar el repositorio**:
    ```bash
    git clone <url-del-repo>
    cd Programa_lab_cosme
    ```

2.  **Configurar Variables de Entorno**:
    Crea un archivo `.env` en la raíz del proyecto (puedes usar `.env.example` como base):
    ```bash
    cp .env.example .env
    ```

3.  **Iniciar la Aplicación**:
    Ejecuta el siguiente comando para construir y levantar los contenedores:
    ```bash
    docker-compose up --build
    ```

4.  **Acceso al Sistema**:
    -   **Frontend**: [http://localhost](http://localhost)
    -   **API Backend**: [http://localhost/api/](http://localhost/api/)
    -   **Panel de Administración**: [http://localhost/admin/](http://localhost/admin/)

## 🔒 Seguridad y Cumplimiento (ALCOA+)

### Audit Trail (Rastro de Auditoría)
Cada acción de creación, actualización (`UPDATE`) o borrado lógico (`DELETE`) genera un registro inmutable en la tabla `AuditLog`.
-   **Integridad**: Protegido contra modificaciones mediante triggers y hashes criptográficos (SHA-256).
-   **Trazabilidad**: Registra el usuario, dirección IP, timestamp y los valores anteriores/nuevos.

### Firma Electrónica
Implementación estricta de firma digital para procesos críticos (ej. Liberación de Lote):
-   Requiere re-ingreso de credenciales (Usuario + Contraseña).
-   Captura el motivo de la firma (Autoría, Revisión, Aprobación).
-   Bloquea la interfaz hasta completar la firma.

## 📚 Documentación

La documentación detallada se encuentra en la carpeta [`docs/`](./docs/):

-   [**Diagrama ERD**](./docs/erd.md): Modelo de datos y relaciones.
-   [**Estrategia Backend**](./docs/backend_strategy.md): Implementación de Audit Trail y validaciones.
-   [**Frontend Walkthrough**](./walkthrough.md): Guía de componentes de UI.

## 🛠️ Desarrollo

### Comandos Útiles (Backend)

Ejecutar migraciones:
```bash
docker-compose exec backend python manage.py migrate
```

Crear superusuario:
```bash
docker-compose exec backend python manage.py createsuperuser
```

### Comandos Útiles (Frontend)

El código fuente del frontend se encuentra en `frontend/`.
```bash
cd frontend
npm install
npm run dev
```

## 📄 Licencia

Propiedad confidencial. Uso restringido bajo autorización.
