-- TCF: Support multiple images per café.
-- Converts the existing image_url column to JSONB.
-- Existing nonempty URLs become one-element JSON arrays.
-- NULL and empty values become empty JSON arrays.
-- No additional images table is created.

BEGIN;

ALTER TABLE cafes
ALTER COLUMN image_url TYPE JSONB
USING (
    CASE
        WHEN image_url IS NULL
             OR BTRIM(image_url) = ''
        THEN '[]'::jsonb
        ELSE jsonb_build_array(image_url)
    END
);

ALTER TABLE cafes
ALTER COLUMN image_url SET DEFAULT '[]'::jsonb;

ALTER TABLE cafes
ADD CONSTRAINT chk_cafe_image_urls_array
CHECK (
    image_url IS NULL
    OR jsonb_typeof(image_url) = 'array'
);

COMMIT;