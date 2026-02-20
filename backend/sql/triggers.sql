-- Trigger que IMPIDE modificar o eliminar registros de audit_log
-- Nota: La tabla core_auditlog debe existir antes de aplicar esto. 
-- El contenedor de DB inicia, luego Django corre migraciones, y este script corre al inicio del contenedor DB.
-- PROBLEMA: Si las tablas no existen, esto fallará al inicio.
-- SOLUCIÓN: Este script se debe correr MANUALMENTE o vía una migración de Django.
-- Sin embargo, docker-compose.yml lo monta en /docker-entrypoint-initdb.d/
-- Los scripts en initdb.d corren ANTES de que Django arranque.
-- Por tanto, las tablas NO EXISTEN aun.
-- CAMBIO DE ESTRATEGIA:
-- Este archivo definirá la FUNCION, pero el TRIGGER se debe crear en una migración de Django.

CREATE OR REPLACE FUNCTION prevent_audit_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Los registros de Audit Trail son inmutables (21 CFR Part 11)';
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;
