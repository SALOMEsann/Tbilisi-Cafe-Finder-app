-- TCF-143: Remove obsolete English-only columns.
-- Run only after Migration 001 has completed successfully.
-- Back up the database before applying this migration.

BEGIN;

-- =========================================================
-- 1. SAFETY CHECK
-- =========================================================

DO $$
DECLARE
    missing_bilingual_columns TEXT;
    missing_legacy_columns TEXT;
    missing_translations BOOLEAN;
BEGIN
    -- All bilingual columns must exist.
    SELECT string_agg(
        required.table_name || '.' || required.column_name,
        ', '
    )
    INTO missing_bilingual_columns
    FROM (
        VALUES
            ('cafes', 'name_en'),
            ('cafes', 'name_ka'),
            ('cafes', 'description_en'),
            ('cafes', 'description_ka'),
            ('cafes', 'neighborhood_en'),
            ('cafes', 'neighborhood_ka'),
            ('cafes', 'address_en'),
            ('cafes', 'address_ka'),
            ('amenities', 'name_en'),
            ('amenities', 'name_ka'),
            ('food_categories', 'name_en'),
            ('food_categories', 'name_ka')
    ) AS required(table_name, column_name)
    WHERE NOT EXISTS (
        SELECT 1
        FROM information_schema.columns AS actual
        WHERE actual.table_schema = 'public'
          AND actual.table_name = required.table_name
          AND actual.column_name = required.column_name
    );

    IF missing_bilingual_columns IS NOT NULL THEN
        RAISE EXCEPTION
            'Migration 002 cannot run. Missing bilingual columns: %',
            missing_bilingual_columns;
    END IF;

    -- All legacy columns must still exist.
    SELECT string_agg(
        required.table_name || '.' || required.column_name,
        ', '
    )
    INTO missing_legacy_columns
    FROM (
        VALUES
            ('cafes', 'name'),
            ('cafes', 'description'),
            ('cafes', 'neighborhood'),
            ('cafes', 'address'),
            ('amenities', 'name'),
            ('food_categories', 'name')
    ) AS required(table_name, column_name)
    WHERE NOT EXISTS (
        SELECT 1
        FROM information_schema.columns AS actual
        WHERE actual.table_schema = 'public'
          AND actual.table_name = required.table_name
          AND actual.column_name = required.column_name
    );

    IF missing_legacy_columns IS NOT NULL THEN
        RAISE EXCEPTION
            'Migration 002 cannot run. Missing legacy columns: %',
            missing_legacy_columns;
    END IF;

    -- Confirm that bilingual values are complete.
    IF EXISTS (
        SELECT 1
        FROM cafes
        WHERE name_en IS NULL OR BTRIM(name_en) = ''
           OR name_ka IS NULL OR BTRIM(name_ka) = ''
           OR description_en IS NULL OR BTRIM(description_en) = ''
           OR description_ka IS NULL OR BTRIM(description_ka) = ''
           OR neighborhood_en IS NULL OR BTRIM(neighborhood_en) = ''
           OR neighborhood_ka IS NULL OR BTRIM(neighborhood_ka) = ''
           OR address_en IS NULL OR BTRIM(address_en) = ''
           OR address_ka IS NULL OR BTRIM(address_ka) = ''
    ) OR EXISTS (
        SELECT 1
        FROM amenities
        WHERE name_en IS NULL OR BTRIM(name_en) = ''
           OR name_ka IS NULL OR BTRIM(name_ka) = ''
    ) OR EXISTS (
        SELECT 1
        FROM food_categories
        WHERE name_en IS NULL OR BTRIM(name_en) = ''
           OR name_ka IS NULL OR BTRIM(name_ka) = ''
    ) THEN
        RAISE EXCEPTION
            'Migration 002 cannot run. Some bilingual values are missing.';
    END IF;
END $$;

-- =========================================================
-- 2. REMOVE LEGACY COLUMNS
-- =========================================================

ALTER TABLE cafes
    DROP COLUMN name,
    DROP COLUMN description,
    DROP COLUMN neighborhood,
    DROP COLUMN address;

ALTER TABLE amenities
    DROP COLUMN name;

ALTER TABLE food_categories
    DROP COLUMN name;

COMMIT;