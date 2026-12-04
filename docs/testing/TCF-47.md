# TCF-47 — Neighborhood Filtering: Testing Documentation

## 1. Objective

Verify that neighborhood filtering works correctly in the Tbilisi Café Finder application.

The feature allows users to filter cafés by neighborhood on both the café browsing page and interactive Leaflet map. It also supports combining neighborhood filtering with existing amenity filters.

## 2. Test Environment

- **Backend:** Django 5.2, Django REST Framework
- **Database:** PostgreSQL with the existing SQL-managed schema
- **Frontend:** React and Vite
- **Map:** React Leaflet, Leaflet, OpenStreetMap
- **Test data:** 20 seeded café records
- **Automated testing:** Django `SimpleTestCase` with mocked database responses

The existing PostgreSQL schema was preserved. No database migrations or schema modifications were required for this feature.

## 3. Implementation Summary

### Backend

Extended the existing endpoint:

`GET /api/cafes/`

Added support for the optional `neighborhood` query parameter.

Example:

`GET /api/cafes/?neighborhood=Vake`

The implementation uses Django's `neighborhood__iexact` lookup to perform case-insensitive neighborhood matching.

Neighborhood conditions are applied to the existing queryset, allowing them to work alongside amenity filters using AND logic.

Added a second endpoint:

`GET /api/cafes/neighborhoods/`

This retrieves distinct neighborhood names from active café records in PostgreSQL for use in the frontend dropdown.

### Frontend

- Created the reusable `NeighborhoodFilter.jsx` component.
- Updated `cafeService.js` to support neighborhood parameters and retrieve available neighborhoods.
- Integrated neighborhood filtering into `Cafe.jsx`.
- Integrated neighborhood filtering into `Map.jsx` and `CafeMap.jsx`.
- Preserved existing amenity selection when changing neighborhoods.
- Added neighborhood-loading error feedback.

## 4. Manual Test Cases

| Test ID | Test Case | Expected Result | Status |
|---|---|---|---|
| TC-01 | Load cafés without filters | All 20 active seeded cafés appear | Passed |
| TC-02 | Filter by Vake | Four active Vake cafés returned | Passed |
| TC-03 | Filter using lowercase `vake` | Same four cafés returned | Passed |
| TC-04 | Combine Vake with Wi-Fi and Pet Friendly | Only cafés matching all conditions returned | Passed |
| TC-05 | Use an unsupported neighborhood | Empty results without application error | Passed |
| TC-06 | Retrieve available neighborhoods | Distinct neighborhood names returned from PostgreSQL | Passed |
| TC-07 | Select a neighborhood on the browsing page | Café results update correctly | Passed |
| TC-08 | Select a neighborhood on the Leaflet map | Displayed markers update correctly | Passed |
| TC-09 | Combine neighborhood and amenity filters in the UI | Only matching cafés and markers appear | Passed |
| TC-10 | Clear neighborhood selection | Amenity selections remain active | Passed |
| TC-11 | Clear amenity selections | Neighborhood selection remains active | Passed |
| TC-12 | Clear all filters | All 20 cafés are restored | Passed |

### Verified Vake Records

The following active café records were confirmed in the Vake neighborhood:

- Vake Corner
- Mziuri Cafe
- Garden Beans
- Green Door Cafe

Vera Garden Cafe was confirmed to belong to Vera, not Vake.

## 5. Automated Backend Tests

Automated tests were implemented in:

`backend/cafes/tests.py`

The test suite contains four tests:

**Existing amenity configuration tests**

- `test_all_five_amenities_are_supported`
- `test_amenity_identifiers`

**New neighborhood endpoint tests**

- `test_neighborhood_list_returns_distinct_names`
- `test_neighborhood_list_returns_empty_list`

The neighborhood endpoint tests use mocked database responses to verify the API response format without requiring Django to create database tables.

### Test Command

```bash
python manage.py test cafes
```

**Result:** Passed — 4 tests.

## 6. Backend and Frontend Verification

The following commands are used for final verification:

**Backend:**

```bash
python manage.py check
python manage.py test cafes
```

**Frontend:**

```bash
npm run build
```

```bash
npx eslint src/pages/Cafe.jsx src/pages/Map.jsx src/components/NeighborhoodFilter.jsx src/components/map/CafeMap.jsx src/services/cafeService.js
```

### Verification Results

- Django system check: Passed (0 issues).
- Django automated tests: Passed (4 tests).
- React production build: Passed.
- ESLint checks: Passed.

## 7. Known Limitations

- Automated neighborhood tests use mocked database responses and do not directly verify PostgreSQL query execution.
- Database-backed automated integration testing will require an agreed migration and test-database setup strategy.
- The map temporarily displays a loading state while filtered café data is being retrieved.
- Neighborhood filtering currently supports selecting one neighborhood at a time.
- Price, rating, and other search filters are implemented in separate issues.

## 8. Conclusion

Neighborhood filtering has been implemented and manually verified on the café browsing page and interactive map.

The feature supports case-insensitive matching, dynamic neighborhood options, and combining neighborhood and amenity conditions.

All four existing and new automated backend tests passed. Final build and lint results should be recorded before closing the issue.