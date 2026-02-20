# Guía de Desarrollo - BioBatch

Esta guía está destinada al equipo técnico responsable del mantenimiento y evolución del sistema **BioBatch**.

## 1. Stack Tecnológico

-   **Backend**: Python 3.11, Django 5.0, Django Rest Framework.
-   **Frontend**: React 18, TypeScript, Vite, Tailwind CSS.
-   **Base de Datos**: PostgreSQL 16.
-   **Infraestructura**: Docker & Docker Compose.
-   **Proxy**: Nginx.

## 2. Configuración del Entorno Local

### Requisitos
-   Docker Desktop instalado y corriendo.
-   Git.
-   (Opcional) Make.

### Pasos Iniciales
1.  Clonar el repositorio:
    ```bash
    git clone ...
    cd Programa_lab_cosme
    ```
2.  Crear archivo de entorno:
    ```bash
    cp .env.example .env
    ```
3.  Levantar servicios:
    ```bash
    docker-compose up --build
    ```
4.  Crear superusuario (para admin de Django):
    ```bash
    docker-compose exec backend python manage.py createsuperuser
    ```

## 3. Estructura del Proyecto

```
Programa_lab_cosme/
├── backend/               # API Django
│   ├── apps/              # Aplicaciones modulares (inventory, production, etc)
│   ├── config/            # Settings y URLs globales
│   └── requirements.txt   # Dependencias Python
├── frontend/              # SPA React
│   ├── src/
│   │   ├── features/      # Arquitectura Feature-based
│   │   └── lib/           # Utilidades compartidas
├── nginx/                 # Configuración del Proxy
├── docs/                  # Documentación del proyecto
└── docker-compose.yml     # Orquestación de contenedores
```

## 4. Estándares de Código (GxP)

Como sistema regulado, el código debe ser **auditado y legible**.

### Backend (Python)
-   Seguir **PEP 8**.
-   Todos los modelos críticos deben heredar de `BaseAuditModel` (ver `apps/core/models.py`).
-   Usa **Type Hints** en todas las funciones nuevas.
-   Documentar con **Docstrings** (Google Style) todas las clases y métodos públicos.

### Frontend (TypeScript)
-   Seguir reglas de ESLint configuradas.
-   Usar **Tipado Estricto** (no `any`).
-   Componentes funcionales con Hooks.
-   Arquitectura por **Features** (`src/features/...`).

## 5. Flujo de Trabajo (Git)

1.  Crea una rama desde `develop`: `feature/nombre-tarea`.
2.  Realiza tus cambios y commits atómicos.
3.  Asegúrate de que los tests pasen (si aplica).
4.  Abre un Pull Request (PR) hacia `develop`.
5.  Requiere aprobación de al menos 1 desarrollador senior.

## 6. Testing

### Backend
Ejecutar tests unitarios:
```bash
docker-compose exec backend pytest
```

### Frontend
Ejecutar tests (Vitest):
```bash
cd frontend
npm run test
```

---

**Nota**: Cualquier cambio en el modelo de datos (`models.py`) requiere crear una nueva migración y actualizar el diagrama ERD en `docs/erd.md`.
