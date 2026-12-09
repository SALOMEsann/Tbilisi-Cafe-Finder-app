# TCF-46 — Café Search by Name Testing Documentation

## 1. Objective

Verify that users can search for cafés by name on both the café browsing page and the interactive map.

Ensure that search supports partial and case-insensitive matching, handles empty queries, and works alongside existing filters.

## 2. Implementation Summary

- Extended the Django `GET /api/cafes/` endpoint to support a `search` query parameter.
- Implemented partial and case-insensitive name matching using `name__icontains`.
- Added whitespace handling using `.strip()`.
- Created a reusable `CafeSearch.jsx` component.
- Integrated search into the café browsing and map pages.
- Updated `cafeService.js` and `CafeMap.jsx` to support search queries.
- Implemented a reusable `useDebounce` hook with a 300 ms delay.
- Added English and Georgian translations for the search interface.
- Preserved compatibility with existing price, neighborhood, and amenity filters.

## 3. Backend Testing

### 3.1 Automated Django Tests

Automated tests were implemented in `backend/cafes/tests.py` using Django's `SimpleTestCase`, DRF's `APIRequestFactory`, and mocked querysets.

| Test Case | Expected Result | Status |
|---|---|---|
| Partial name search | Apply `name__icontains` lookup | Passed |
| Case-insensitive search | Use Django's case-insensitive lookup | Passed |
| Whitespace-only search | Do not apply a name filter | Passed |
| Search with surrounding whitespace | Remove surrounding whitespace before filtering | Passed |
| Search combined with price and neighborhood | Apply all three filtering conditions | Passed |

**Test command:**

```bash
cd backend
python manage.py test cafes
```

**Test result:**

```text
Ran 13 tests

OK
```

All 13 automated tests passed, including the eight existing tests for amenity configuration, neighborhood filtering, and price filtering.

### 3.2 Manual API Testing

| API Request | Expected Result | Status |
|---|---|---|
| `/api/cafes/?search=garden` | Return cafés whose names contain "garden" | Passed |
| `/api/cafes/?search=GARDEN` | Return the same matching cafés | Passed |
| `/api/cafes/?search=xyznotfound` | Return an empty results array | Passed |
| `/api/cafes/?search=%20%20` | Return active cafés without name filtering | Passed |
| `/api/cafes/?search=garden&max_price=2` | Apply name and maximum price filters together | Passed |

## 4. Frontend Testing

Manual testing was performed on the café browsing and interactive map pages.

| Test Case | Expected Result | Status |
|---|---|---|
| Enter a partial café name | Matching cafés appear | Passed |
| Enter the same name in uppercase | Results remain consistent | Passed |
| Search for a nonexistent café | No matching cafés are displayed | Passed |
| Enter whitespace only | Existing results remain available | Passed |
| Clear the search input | Results matching remaining filters return | Passed |
| Combine search with price, neighborhood, and amenities | All filters work together | Passed |
| Search on the map page | Café markers update according to matching results | Passed |
| Switch between English and Georgian | Search labels and placeholders translate | Passed |
| Change language while searching | Entered search text remains unchanged | Passed |
| Type continuously | API requests are delayed using 300 ms debouncing | Passed |
| Change search while using the map | Map zoom and selected style remain unchanged | Passed |

## 5. Code Validation

Run the following checks from the project root:

```bash
npx eslint src/components/CafeSearch.jsx src/hooks/useDebounce.js src/services/cafeService.js src/pages/Cafe.jsx src/pages/Map.jsx src/components/map/CafeMap.jsx
npm run build
```

**Results:**

- **ESLint:** Passed — No errors were detected in the updated frontend files.
- **Production Build:** Passed — `npm run build` completed successfully.
- **Warnings:** Vite reported a non-blocking warning about JavaScript chunks exceeding 500 KB after minification.
- **Overall:** All frontend validation checks passed. No issues affecting café search functionality were detected.

## 6. Notes and Limitations

- Search currently matches café names stored in the existing PostgreSQL database.
- Searching translated Georgian café names will require additional backend support when database translations are implemented.
- Search uses case-insensitive substring matching rather than fuzzy matching.
- The frontend uses a 300 ms debounce to reduce unnecessary API requests.
- Search state is currently managed separately on the café browsing and map pages.
- No database migrations or schema changes were required.
- Automated tests verify query construction through mocks; manual API testing verifies actual search behavior.

## 7. Conclusion

Café search by name was successfully implemented and manually verified on both the café browsing and interactive map pages.

All 13 Django tests passed, including the five new search tests.

The feature supports partial and case-insensitive matching, combines with existing filters, and maintains English and Georgian interface compatibility.