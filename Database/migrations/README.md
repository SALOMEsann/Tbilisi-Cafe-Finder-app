# Database Migration Guide

## Overview

Tbilisi Café Finder uses a hybrid database management approach.

- **SQL-managed tables:** Existing application tables are created through `Database/schema.sql` and updated using SQL migration scripts.
- **Django-managed tables:** Django creates and updates its supporting tables through Django migrations.

SQL-managed Django models use `managed = False`. Django can query these tables but does not manage their database schema.

Examples of SQL-managed tables include `cafes`, `amenities`, `food_categories`, `users`, and `roles`.

Examples of Django-managed tables include `moderator_requests`, `authtoken_token`, and `django_migrations`.

## Fresh Database Setup

For a new, empty database:

1. Create the PostgreSQL database.
2. Execute `Database/schema.sql`.
3. Execute `Database/seed.sql`.
4. Configure the backend `.env` file.
5. Run Django migrations using `python manage.py migrate`.

The current `schema.sql` already defines the bilingual English and Georgian columns.

**Do not run migrations 001 and 002 on a newly created bilingual database.** These migrations are intended for databases using the original English-only schema.

## Upgrading an Existing Database

The following migrations convert an existing English-only database to the bilingual schema.

### Migration 001 — Add Bilingual Columns

File: `001_bilingual_columns.sql`

This migration:

- Adds English (`_en`) and Georgian (`_ka`) columns to `cafes`, `amenities`, and `food_categories`.
- Preserves existing English values.
- Populates Georgian translations for the original seeded records.
- Validates that required translations are present.
- Applies `NOT NULL` and uniqueness constraints.

The current script contains translations for 20 cafés, 5 amenities, and 4 food categories. Databases containing additional or renamed records require reviewed translation mappings before migration.

### Migration 002 — Remove Legacy Columns

File: `002_remove_legacy_columns.sql`

This migration removes the original English-only columns after the bilingual data has been migrated and verified.

It removes:

- `cafes.name`, `description`, `neighborhood`, and `address`
- `amenities.name`
- `food_categories.name`

This is a destructive schema change. Confirm that all application code has been updated to use the bilingual columns before executing it.

## Upgrade Procedure

**Before proceeding:**

- Stop applications and background jobs that may write to the database.
- Confirm that the database uses the original English-only schema.
- Confirm that the migration scripts are compatible with the existing data.
- Create and verify a PostgreSQL backup.
- Test the upgrade on a restored copy of the database.

### 1. Back Up the Database

Example:

```bash
pg_dump -h 127.0.0.1 -U tcf_app \
  -d tbilisi_cafe_finder \
  -Fc -f ~/tcf-before-upgrade.dump
```

Check the backup:

```bash
pg_restore --list ~/tcf-before-upgrade.dump
```

Store database backups securely and do not commit them to Git.

### 2. Apply Migration 001

From the project root:

```bash
psql -h 127.0.0.1 -U tcf_app \
  -d YOUR_DATABASE_NAME \
  -v ON_ERROR_STOP=1 \
  -f Database/migrations/001_bilingual_columns.sql
```

Replace `YOUR_DATABASE_NAME` with the intended database name.

Verify that all required English and Georgian fields contain valid information before proceeding.

### 3. Apply Migration 002

Only after Migration 001 succeeds and the updated application has been verified:

```bash
psql -h 127.0.0.1 -U tcf_app \
  -d YOUR_DATABASE_NAME \
  -v ON_ERROR_STOP=1 \
  -f Database/migrations/002_remove_legacy_columns.sql
```

### 4. Verify the Database

Check the record counts:

```sql
SELECT COUNT(*) FROM cafes;
SELECT COUNT(*) FROM amenities;
SELECT COUNT(*) FROM food_categories;
```

For the original seed data, the expected counts are:

| Table | Expected count |
|---|---:|
| cafes | 20 |
| amenities | 5 |
| food_categories | 4 |

Check the final schema:

```sql
\d cafes
\d amenities
\d food_categories
```

Confirm that bilingual columns exist, the legacy columns have been removed, and constraints and relationships remain intact.

### 5. Run Django Migrations

From the `backend` directory, with the correct database configuration:

```bash
python manage.py migrate
```

Django migrations manage Django-owned tables. Existing SQL-managed application tables remain unmanaged.

### 6. Validate the Application

Run:

```bash
python manage.py check
python manage.py test cafes
```

Also verify registration, login, café browsing, search, filters, map markers, recommendations, and translated content in both languages.

## Migration Safety

- Apply migrations in numerical order.
- Never execute `schema.sql` over an existing populated database.
- Never apply a migration blindly or run it twice.
- Review each script's schema preconditions before execution.
- Do not use `--fake` for Django migrations without reviewing the database state and migration dependencies.
- If a migration fails, investigate the error before retrying.
- Perform production upgrades only after successful testing on a restored database.

## Migration Tracking

SQL migrations are currently managed manually.

The team tracks migration changes through GitHub and this documentation rather than maintaining a separate SQL migration-history table.

Developers are responsible for verifying their database schema and recording which migrations they have applied.

If the project grows significantly, an automated migration-tracking solution may be introduced in the future.