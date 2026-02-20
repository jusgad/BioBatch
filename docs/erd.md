```mermaid
erDiagram
    %% User Management
    CustomUser {
        int id PK
        string username
        string email
        string password_hash
        string role "ADMIN, QA_MANAGER, PRODUCTION_MANAGER, OPERATOR, AUDITOR"
        boolean is_active "Soft Delete"
        datetime created_at
        datetime updated_at
    }

    Roles {
        string name PK "Enum: ADMIN, QA_MANAGER..."
        string description
    }

    %% Audit & Compliance
    AuditLog {
        int id PK
        int user_id FK
        string action "CREATE, UPDATE, DELETE, LOGIN, SIGN"
        json details "Old vs New values"
        string reason "Reason for change (ALCOA+)"
        datetime timestamp
        string ip_address
    }

    %% WMS - Warehouse Management System
    Material {
        int id PK
        string code
        string name
        string lpn "License Plate Number"
        string status "QUARANTINE, APPROVED, REJECTED"
        boolean is_active
        datetime expiry_date
    }

    %% MES - Manufacturing Execution System
    Formula {
        int id PK
        string code
        string version
        float tolerance_percentage
        boolean is_active
        string instructions
    }

    BatchRecord {
        int id PK
        int formula_id FK
        string batch_number
        string status "IN_PROGRESS, COMPLETED, RELEASED"
        int created_by_id FK
        datetime start_time
        datetime end_time
    }

    WeighingLog {
        int id PK
        int batch_record_id FK
        int material_id FK
        float target_weight
        float actual_weight
        int equipment_id FK
        int performed_by_id FK
        datetime timestamp
        boolean verified "Within tolerance"
    }

    %% LIMS - Laboratory Information Management System
    LabResult {
        int id PK
        int batch_record_id FK
        string test_name
        string result_value
        string status "PASS, FAIL"
        int approved_by_id FK "Director Técnico"
        datetime approval_date
    }

    %% Equipment Management
    Equipment {
        int id PK
        string name
        string serial_number
        datetime calibration_date
        datetime calibration_due_date
        boolean is_active
    }

    %% Relationships
    CustomUser ||--o{ AuditLog : "initiates"
    CustomUser ||--o{ BatchRecord : "manages"
    CustomUser ||--o{ WeighingLog : "performs"
    CustomUser ||--o{ LabResult : "approves"

    BatchRecord ||--|| Formula : "based_on"
    BatchRecord ||--o{ WeighingLog : "contains"
    BatchRecord ||--o{ LabResult : "tested_in"

    WeighingLog ||--|| Material : "consumes"
    WeighingLog ||--|| Equipment : "measures_with"

    Material ||--o{ AuditLog : "tracked_by"
    Formula ||--o{ AuditLog : "tracked_by"
    BatchRecord ||--o{ AuditLog : "tracked_by"
```
