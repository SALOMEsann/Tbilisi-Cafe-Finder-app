-- =========================================================
-- TCF-143: BILINGUAL DATABASE MIGRATION
-- English and Georgian data conversion
--
-- TEST VERSION: tcf_bilingual_verify ONLY
-- Source: Database/seed.sql
-- =========================================================

BEGIN;

-- =========================================================
-- 1. SAFETY CHECK
-- =========================================================


-- Verify that this database still uses the original schema.
-- This migration must not run twice or on a fresh bilingual database.


-- =========================================================
-- 1. SAFETY CHECK
-- =========================================================

-- Migration 001 requires the original English-only schema.
-- Reject missing legacy columns or existing bilingual columns.

DO $$
DECLARE
    missing_legacy_columns TEXT;
    existing_bilingual_columns TEXT;
BEGIN
    -- Check that all required original columns exist.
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
            'Migration 001 cannot run. Missing legacy columns: %',
            missing_legacy_columns;
    END IF;

    -- Check that none of the new bilingual columns exist.
    SELECT string_agg(
        expected.table_name || '.' || expected.column_name,
        ', '
    )
    INTO existing_bilingual_columns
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
    ) AS expected(table_name, column_name)
    WHERE EXISTS (
        SELECT 1
        FROM information_schema.columns AS actual
        WHERE actual.table_schema = 'public'
          AND actual.table_name = expected.table_name
          AND actual.column_name = expected.column_name
    );

    IF existing_bilingual_columns IS NOT NULL THEN
        RAISE EXCEPTION
            'Migration 001 cannot run. Bilingual columns already exist: %',
            existing_bilingual_columns;
    END IF;
END $$;


-- =========================================================
-- 2. ADD BILINGUAL COLUMNS
-- =========================================================

ALTER TABLE cafes
    ADD COLUMN name_en VARCHAR(150),
    ADD COLUMN name_ka VARCHAR(150),
    ADD COLUMN description_en TEXT,
    ADD COLUMN description_ka TEXT,
    ADD COLUMN neighborhood_en VARCHAR(100),
    ADD COLUMN neighborhood_ka VARCHAR(100),
    ADD COLUMN address_en VARCHAR(255),
    ADD COLUMN address_ka VARCHAR(255);

ALTER TABLE amenities
    ADD COLUMN name_en VARCHAR(100),
    ADD COLUMN name_ka VARCHAR(100);

ALTER TABLE food_categories
    ADD COLUMN name_en VARCHAR(100),
    ADD COLUMN name_ka VARCHAR(100);


-- =========================================================
-- 3. PRESERVE EXISTING ENGLISH DATA
-- =========================================================

UPDATE cafes
SET
    name_en = name,
    description_en = description,
    neighborhood_en = neighborhood,
    address_en = address;

UPDATE amenities
SET name_en = name;

UPDATE food_categories
SET name_en = name;


-- =========================================================
-- 4. VALIDATE UNIQUE ENGLISH CAFE NAMES
-- =========================================================

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM cafes
        GROUP BY name_en
        HAVING COUNT(*) > 1
    ) THEN
        RAISE EXCEPTION
            'Migration failed: duplicate English cafe names.';
    END IF;
END $$;


-- =========================================================
-- 5. GEORGIAN AMENITY TRANSLATIONS
-- =========================================================

UPDATE amenities
SET name_ka = CASE name_en
    WHEN 'Wi-Fi'
        THEN 'Wi-Fi'
    WHEN 'Quiet Atmosphere'
        THEN 'მშვიდი გარემო'
    WHEN 'Laptop Friendly'
        THEN 'ლეპტოპისთვის მოსახერხებელი'
    WHEN 'Outdoor Seating'
        THEN 'გარე დასაჯდომი ადგილი'
    WHEN 'Pet Friendly'
        THEN 'შინაური ცხოველებისთვის შესაფერისი'
    ELSE NULL
END;


-- =========================================================
-- 6. GEORGIAN FOOD CATEGORY TRANSLATIONS
-- =========================================================

UPDATE food_categories
SET name_ka = CASE name_en
    WHEN 'Georgian' THEN 'ქართული'
    WHEN 'Asian' THEN 'აზიური'
    WHEN 'Mexican' THEN 'მექსიკური'
    WHEN 'Italian' THEN 'იტალიური'
    ELSE NULL
END;


-- =========================================================
-- 7. GEORGIAN CAFE TRANSLATIONS
-- Match cafes using their existing English names.
-- Preserve cafe_id and all relationships.
-- =========================================================

UPDATE cafes AS c
SET
    name_ka = t.name_ka,
    description_ka = t.description_ka,
    neighborhood_ka = t.neighborhood_ka,
    address_ka = t.address_ka
FROM (
    VALUES
    (
        'Rustaveli Brew',
        'რუსთაველის ბრიუ',
        'თანამედროვე ქალაქის კაფე, რომელიც შესაფერისია ყავის დასალევად, სწავლისა და არაფორმალური შეხვედრებისთვის.',
        'რუსთაველი',
        'რუსთაველის გამზირი 12, თბილისი'
    ),
    (
        'Vake Corner',
        'ვაკის კუთხე',
        'მყუდრო უბნის კაფე კომფორტული დასაჯდომი ადგილებითა და მშვიდი გარემოთი.',
        'ვაკე',
        'ჭავჭავაძის გამზირი 34, თბილისი'
    ),
    (
        'Old Town Coffee House',
        'ძველი ქალაქის ყავის სახლი',
        'მყუდრო კაფე, რომელიც ისტორიული თბილისის ატმოსფეროთია შთაგონებული.',
        'ძველი თბილისი',
        'კოტე აფხაზის ქუჩა 15, თბილისი'
    ),
    (
        'Saburtalo Beans',
        'საბურთალოს ბინსი',
        'მყუდრო კაფე სტუდენტებისთვის, დისტანციური თანამშრომლებისა და ყავის მოყვარულებისთვის.',
        'საბურთალო',
        'პეკინის გამზირი 28, თბილისი'
    ),
    (
        'Vera Coffee Lab',
        'ვერას ყავის ლაბორატორია',
        'თანამედროვე ყავის კაფე მშვიდი და მინიმალისტური ინტერიერით.',
        'ვერა',
        'ბარნოვის ქუჩა 21, თბილისი'
    ),
    (
        'Freedom Cup',
        'თავისუფლების ფინჯანი',
        'ცენტრალური კაფე, რომელიც ყავას, წასახემსებელ პროდუქტებსა და ქალაქის აქტიურ ატმოსფეროს გთავაზობთ.',
        'სოლოლაკი',
        'ლეონიძის ქუჩა 8, თბილისი'
    ),
    (
        'Mziuri Cafe',
        'მზიური კაფე',
        'ნათელი კაფე მწვანე სივრცეებთან ახლოს, შიდა და გარე დასაჯდომი ადგილებით.',
        'ვაკე',
        'ჭავჭავაძის გამზირი 18, თბილისი'
    ),
    (
        'Tbilisi Roasters',
        'თბილისი როსთერსი',
        'სპეციალიზებული ტიპის კაფე, რომელიც ახლად მომზადებულ ყავაზეა ორიენტირებული.',
        'მარჯანიშვილი',
        'აღმაშენებლის გამზირი 42, თბილისი'
    ),
    (
        'Garden Beans',
        'გარდენ ბინსი',
        'მშვიდი კაფე ბაღით შთაგონებული გარემოთი.',
        'ვაკე',
        'ფალიაშვილის ქუჩა 7, თბილისი'
    ),
    (
        'Metro Mug',
        'მეტრო მუგი',
        'ხელმისაწვდომი კაფე, რომელიც მოსახერხებელია სტუდენტებისა და მგზავრებისთვის.',
        'საბურთალო',
        'ვაჟა-ფშაველას გამზირი 16, თბილისი'
    ),
    (
        'Avlabari Coffee Point',
        'ავლაბრის ყავის კუთხე',
        'მეგობრული ადგილობრივი კაფე არაფორმალური გარემოთი და ახლომდებარე ქალაქის ხედებით.',
        'ავლაბარი',
        'ქეთევან წამებულის გამზირი 11, თბილისი'
    ),
    (
        'Vera Garden Cafe',
        'ვერას ბაღის კაფე',
        'კომფორტული უბნის კაფე გარე დასაჯდომი ადგილებით.',
        'ვერა',
        'პეტრიაშვილის ქუჩა 9, თბილისი'
    ),
    (
        'Liberty Beans',
        'ლიბერთი ბინსი',
        'ხალხმრავალი ცენტრალური კაფე სწრაფი ყავის შესვენებისა და არაფორმალური შეხვედრებისთვის.',
        'ქალაქის ცენტრი',
        'პუშკინის ქუჩა 5, თბილისი'
    ),
    (
        'Dighomi Brew House',
        'დიღმის ბრიუ ჰაუსი',
        'ვრცელი კაფე მშვიდი გარეუბნული ატმოსფეროთი.',
        'დიღომი',
        'ლიუბლიანას ქუჩა 24, თბილისი'
    ),
    (
        'University Coffee Spot',
        'უნივერსიტეტის ყავის კუთხე',
        'ხელმისაწვდომი კაფე სტუდენტებისა და ლეპტოპით მომუშავე ადამიანებისთვის.',
        'საბურთალო',
        'უნივერსიტეტის ქუჩა 10, თბილისი'
    ),
    (
        'Sololaki Hideaway',
        'სოლოლაკის მყუდრო კაფე',
        'პატარა მშვიდი კაფე სოლოლაკის ისტორიულ ქუჩებს შორის.',
        'სოლოლაკი',
        'ლადო ასათიანის ქუჩა 17, თბილისი'
    ),
    (
        'Riverside Cup',
        'რივერსაიდ ფინჯანი',
        'თანამედროვე კაფე მშვიდი ატმოსფეროთი მტკვრის მდინარესთან ახლოს.',
        'ჩუღურეთი',
        'აღმაშენებლის გამზირი 63, თბილისი'
    ),
    (
        'Green Door Cafe',
        'მწვანე კარის კაფე',
        'შინაური ცხოველებისთვის შესაფერისი უბნის კაფე არაფორმალური, ბაღის სტილის გარემოთი.',
        'ვაკე',
        'აბაშიძის ქუჩა 29, თბილისი'
    ),
    (
        'Morning Owl',
        'დილის ბუ',
        'ადრე გახსნილი კაფე მგზავრების, სტუდენტებისა და დისტანციურად მომუშავე ადამიანებისთვის.',
        'მარჯანიშვილი',
        'მარჯანიშვილის ქუჩა 18, თბილისი'
    ),
    (
        'Mtatsminda View Cafe',
        'მთაწმინდის ხედის კაფე',
        'პრემიუმ კაფე მშვიდი ატმოსფეროთი, რომელიც თბილისის ხედებითაა შთაგონებული.',
        'მთაწმინდა',
        'ჩონქაძის ქუჩა 20, თბილისი'
    )
) AS t(
    name_en,
    name_ka,
    description_ka,
    neighborhood_ka,
    address_ka
)
WHERE c.name_en = t.name_en;


-- =========================================================
-- 8. VALIDATE ALL BILINGUAL DATA
-- =========================================================

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM cafes
        WHERE
            NULLIF(TRIM(name_en), '') IS NULL
            OR NULLIF(TRIM(name_ka), '') IS NULL
            OR NULLIF(TRIM(description_en), '') IS NULL
            OR NULLIF(TRIM(description_ka), '') IS NULL
            OR NULLIF(TRIM(neighborhood_en), '') IS NULL
            OR NULLIF(TRIM(neighborhood_ka), '') IS NULL
            OR NULLIF(TRIM(address_en), '') IS NULL
            OR NULLIF(TRIM(address_ka), '') IS NULL
    ) THEN
        RAISE EXCEPTION
            'Migration failed: missing cafe translations.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM amenities
        WHERE
            NULLIF(TRIM(name_en), '') IS NULL
            OR NULLIF(TRIM(name_ka), '') IS NULL
    ) THEN
        RAISE EXCEPTION
            'Migration failed: missing amenity translations.';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM food_categories
        WHERE
            NULLIF(TRIM(name_en), '') IS NULL
            OR NULLIF(TRIM(name_ka), '') IS NULL
    ) THEN
        RAISE EXCEPTION
            'Migration failed: missing food category translations.';
    END IF;
END $$;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM cafes
        WHERE name_ka IS NULL
           OR description_ka IS NULL
           OR neighborhood_ka IS NULL
           OR address_ka IS NULL
    ) THEN
        RAISE EXCEPTION
            'Migration 001 failed: some cafes have no Georgian translations.';
    END IF;
END $$;


-- =========================================================
-- 9. APPLY NOT NULL CONSTRAINTS
-- =========================================================

ALTER TABLE cafes
    ALTER COLUMN name_en SET NOT NULL,
    ALTER COLUMN name_ka SET NOT NULL,
    ALTER COLUMN description_en SET NOT NULL,
    ALTER COLUMN description_ka SET NOT NULL,
    ALTER COLUMN neighborhood_en SET NOT NULL,
    ALTER COLUMN neighborhood_ka SET NOT NULL,
    ALTER COLUMN address_en SET NOT NULL,
    ALTER COLUMN address_ka SET NOT NULL;

ALTER TABLE amenities
    ALTER COLUMN name_en SET NOT NULL,
    ALTER COLUMN name_ka SET NOT NULL;

ALTER TABLE food_categories
    ALTER COLUMN name_en SET NOT NULL,
    ALTER COLUMN name_ka SET NOT NULL;


-- =========================================================
-- 10. APPLY UNIQUE CONSTRAINTS
-- =========================================================

ALTER TABLE amenities
    ADD CONSTRAINT uq_amenities_name_en UNIQUE (name_en),
    ADD CONSTRAINT uq_amenities_name_ka UNIQUE (name_ka);

ALTER TABLE food_categories
    ADD CONSTRAINT uq_food_categories_name_en UNIQUE (name_en),
    ADD CONSTRAINT uq_food_categories_name_ka UNIQUE (name_ka);


-- =========================================================
-- 11. FINISH MIGRATION
-- =========================================================

COMMIT;