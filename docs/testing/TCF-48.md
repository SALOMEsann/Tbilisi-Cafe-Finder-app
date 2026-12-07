# TCF-48 — Price Filtering Testing Documentation

## 1. Objective

Verify that users can filter cafés based on their maximum preferred price level on both the café browsing page and the interactive map.

Ensure that price filtering works alongside existing amenity and neighborhood filters without affecting other application functionality.

## 2. Implementation Summary

- Extended the Django `GET /api/cafes/` endpoint to support the `max_price` query parameter.
- Added validation to accept only price levels `1`, `2`, and `3`.
- Implemented filtering using Django's `price_level__lte` lookup.
- Created a reusable `PriceFilter.jsx` component.
- Integrated price filtering into `Cafe.jsx` and `Map.jsx`.
- Updated `cafeService.js` to include the selected maximum price in API requests.
- Added English and Georgian translations for price filter labels.
- Preserved compatibility with existing amenity and neighborhood filtering.

## 3. Backend Testing

### 3.1 Automated Django Tests

Automated tests were implemented in `backend/cafes/tests.py` using Django's `SimpleTestCase`, DRF's `APIRequestFactory`, and mocked querysets.

| Test Case | Expected Result | Status |
|---|---|---|
| Invalid price parameter | Reject unsupported values with HTTP 400 | Passed |
| Valid price levels | Apply `price_level__lte` for levels 1, 2, and 3 | Passed |
| Missing price parameter | Do not apply a price restriction | Passed |
| Combined price and neighborhood filters | Apply both conditions to the queryset | Passed |

The existing amenity configuration and neighborhood endpoint tests were also executed successfully.

**Test command:**

```bash
cd backend
python manage.py test cafes
```

**Test results:**

```text
Ran 8 tests

OK
```

All eight automated tests passed.

### 3.2 Manual API Testing

| API Request | Expected Result | Status |
|---|---|---|
| `/api/cafes/?max_price=1` | Return cafés with price level 1 | Passed |
| `/api/cafes/?max_price=2` | Return cafés with price levels 1 and 2 | Passed |
| `/api/cafes/?max_price=3` | Return cafés with price levels 1, 2, and 3 | Passed |
| `/api/cafes/` | Return active cafés without a price restriction | Passed |
| `/api/cafes/?max_price=5` | Return HTTP 400 Bad Request | Passed |
| `/api/cafes/?neighborhood=Vake&amenities=wifi&max_price=2` | Return cafés matching all specified conditions | Passed |

## 4. Frontend Testing

Manual testing was performed on the café browsing and interactive map pages.

| Test Case | Expected Result | Status |
|---|---|---|
| Select `$` | Display cafés with price level 1 | Passed |
| Select `$$` | Display cafés with price levels 1 and 2 | Passed |
| Select `$$$` | Display cafés with price levels 1, 2, and 3 | Passed |
| Select Any price | Remove the price restriction | Passed |
| Combine price and neighborhood filters | Return cafés matching both conditions | Passed |
| Combine price and amenity filters | Return cafés matching both conditions | Passed |
| Combine all three filters | Apply price, neighborhood, and amenity filtering together | Passed |
| Change price on map | Update café markers according to selected price | Passed |
| Switch between English and Georgian | Translate price filter labels correctly | Passed |
| Change language while price is selected | Preserve selected price level | Passed |
| Change price while map is zoomed or another style is selected | Preserve map position, zoom, and selected style | Passed |

## 5. Code Validation

The updated frontend was checked using ESLint and the Vite production build.

**Commands:**

```bash
npx eslint src/components/PriceFilter.jsx src/pages/Cafe.jsx src/pages/Map.jsx src/components/map/CafeMap.jsx src/services/cafeService.js
npm run build
```

**Results:**

- ESLint completed without errors after correcting the missing `selectedMaxPrice` parameter in `getCafesForMap()`.
- The production build completed successfully.
- Vite reported a non-blocking warning about JavaScript chunks larger than 500 KB after minification.

The chunk-size warning is unrelated to price-filtering functionality and can be addressed during future performance optimization.

## 6. Notes and Limitations

- Price filtering represents a maximum budget rather than an exact price-level match.
- Selecting `$$$` and selecting Any price may return identical results if all cafés have valid price levels between 1 and 3.
- Missing or undefined price levels may be excluded when a maximum price is selected.
- The API rejects invalid `max_price` values with HTTP 400.
- No database migrations or schema changes were required.
- The existing café database remained unchanged.
- Automated tests verify query construction and validation using mocks; manual API testing verifies the behavior against actual café data.

## 7. Conclusion

Price filtering was successfully implemented and tested on both the café browsing page and the interactive map.

All eight automated Django tests passed, and manual testing confirmed that the feature works with existing filters, supports English and Georgian interface labels, and preserves map functionality.

**TCF-48 meets its acceptance criteria and is ready for code review.**