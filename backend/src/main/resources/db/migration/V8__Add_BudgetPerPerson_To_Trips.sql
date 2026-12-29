-- MapMyJourney - Migración V8
-- Fecha: 2025-12-15
-- Descripcion: Agregar columna budget_per_person a la tabla trips

ALTER TABLE trips ADD COLUMN IF NOT EXISTS budget_per_person DECIMAL(10,2);
ALTER TABLE trips ADD CONSTRAINT IF NOT EXISTS chk_budget_per_person_non_negative CHECK (budget_per_person >= 0);
