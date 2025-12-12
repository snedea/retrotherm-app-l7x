# Architecture Fix 1

## Test Failures Summary

| # | Test Name | Category | Status |
|---|-----------|----------|--------|
| 1 | `mercury_height_handles_NaN` | Error Paths | FAILED |
| 2 | `full_api_response_simulation_arctic` | Integration Boundaries | FAILED |
| 3 | API Key Hardcoded | Spec Violation | VIOLATION |

**Overall:** 2 test failures + 1 spec violation blocking release

---

## Root Cause Analysis

### Failure 1: NaN Input Not Handled in `calculateMercuryHeight()`

**What happened:**
When `calculateMercuryHeight()` receives `NaN` as input, it returns `NaN` instead of a safe fallback value.

**Why it failed:**
JavaScript's `Math.max()` and `Math.min()` propagate `NaN`:
```javascript
Math.max(0, Math.min(100, NaN))  // Returns NaN, not 0
```

**Root cause:**
The function assumes all inputs are valid numbers. There is no input validation guard clause.

**Risk if unfixed:**
If the API returns malformed data (e.g., `main.temp` is `undefined` or `null`), the CSS `height` property would be set to `NaN%`, causing undefined rendering behavior.

---

### Failure 2: Floating-Point Precision Issue at -40°C Boundary

**What happened:**
When simulating Arctic weather at 233.15K (which should be exactly -40°C), the mercury height calculation returns `3.157967714489334e-14` instead of `0`.

**Why it failed:**
IEEE 754 floating-point arithmetic introduces precision errors:
```javascript
233.15 - 273.15 = -39.99999999999999684  // Not exactly -40
```

This microscopic difference propagates through the height calculation:
```javascript
((-39.99999999999999684 - (-40)) / 90) * 100 = 3.157967714489334e-14
```

**Root cause:**
The calculation chain lacks rounding to normalize floating-point errors near boundary values.

**Risk if unfixed:**
Minor - visually imperceptible, but could cause strict equality assertions to fail in downstream code.

---

### Spec Violation: Hardcoded API Key

**What happened:**
Line 15 of `app.js` contains a hardcoded API key:
```javascript
const API_KEY = 'c4b27d06b0817cd09f83aa58745fda97';
```

**Required by spec (section 4.1):**
```javascript
const API_KEY = '[INSERT_API_KEY_HERE]';
```

**Root cause:**
Builder used a real API key for testing but did not replace it with the placeholder before completion.

**Risk if unfixed:**
1. Violates specification compliance
2. Credential exposure if committed to version control
3. API key could be revoked if abused

---

## Required Changes

### File: `app.js`

#### Change 1: Add NaN Guard to `calculateMercuryHeight()` (Lines 82-88)

**Problem:** Function does not validate input, allowing NaN to propagate through calculations.

**Current Code (lines 82-88):**
```javascript
function calculateMercuryHeight(tempCelsius) {
    // Calculate raw percentage
    const percentage = ((tempCelsius - MIN_TEMP_CELSIUS) / TEMP_RANGE) * 100;

    // Clamp between 0 and 100
    return Math.max(0, Math.min(100, percentage));
}
```

**Fix:** Add input validation guard clause at the start of the function. The guard must:
1. Check if input is not a number type (`typeof tempCelsius !== 'number'`)
2. Check if input is NaN (`Number.isNaN(tempCelsius)`)
3. Return `0` (minimum height) for invalid inputs

**Expected Code:**
```javascript
function calculateMercuryHeight(tempCelsius) {
    // Guard against invalid input - return minimum height for non-numeric values
    if (typeof tempCelsius !== 'number' || Number.isNaN(tempCelsius)) {
        return 0;
    }

    // Calculate raw percentage
    const percentage = ((tempCelsius - MIN_TEMP_CELSIUS) / TEMP_RANGE) * 100;

    // Clamp between 0 and 100
    return Math.max(0, Math.min(100, percentage));
}
```

**Notes:**
- Use `Number.isNaN()` instead of global `isNaN()` for type safety (global `isNaN()` coerces non-numbers)
- Return `0` matches the "Minimum Temperature Display" Gherkin scenario behavior

---

#### Change 2: Add Floating-Point Rounding (Lines 82-88)

**Problem:** Floating-point precision errors cause boundary values to slightly miss 0% and 100%.

**Fix:** Round the calculated percentage to 3 decimal places before clamping. This is sufficient precision for CSS rendering while eliminating IEEE 754 noise.

**Expected Code (combined with Change 1):**
```javascript
function calculateMercuryHeight(tempCelsius) {
    // Guard against invalid input - return minimum height for non-numeric values
    if (typeof tempCelsius !== 'number' || Number.isNaN(tempCelsius)) {
        return 0;
    }

    // Calculate raw percentage
    const percentage = ((tempCelsius - MIN_TEMP_CELSIUS) / TEMP_RANGE) * 100;

    // Round to 3 decimal places to avoid floating-point precision issues
    const rounded = Math.round(percentage * 1000) / 1000;

    // Clamp between 0 and 100
    return Math.max(0, Math.min(100, rounded));
}
```

**Implementation Notes:**
- Rounding to 3 decimal places (0.001% precision) is imperceptible visually
- This preserves accurate display for normal temperatures while eliminating boundary errors
- Alternative: Could use `Number.EPSILON` comparison, but rounding is simpler and more robust

---

#### Change 3: Replace Hardcoded API Key (Line 15)

**Problem:** API key is hardcoded instead of using placeholder.

**Current Code (line 15):**
```javascript
const API_KEY = 'c4b27d06b0817cd09f83aa58745fda97';
```

**Fix:** Replace with the spec-mandated placeholder:
```javascript
const API_KEY = '[INSERT_API_KEY_HERE]';
```

**Implementation Notes:**
- This is a simple string replacement
- The app already has logic (lines 285-287) to detect and warn about unconfigured API keys
- Existing code handles this gracefully by showing an error message to the user

---

## Verification

After implementing fixes, Builder should verify:

### 1. Run Test Suite
```bash
node test-runner.js
```

**Expected Result:** All 35 tests passing (100% pass rate)

### 2. Verify Specific Tests Pass

| Test Name | Expected Result |
|-----------|-----------------|
| `mercury_height_handles_NaN` | `0` (was `NaN`) |
| `full_api_response_simulation_arctic` | `0` (was `3.157967714489334e-14`) |

### 3. Verify API Key Placeholder
```bash
grep "API_KEY" app.js
```

**Expected Output:**
```
const API_KEY = '[INSERT_API_KEY_HERE]';
```

### 4. Manual Smoke Test
1. Open `index.html` in browser
2. Verify error message: "Please configure your OpenWeatherMap API key in app.js"
3. This confirms the placeholder detection logic works

---

## Acceptance Criteria Updates

**No changes needed.**

The existing Gherkin scenarios in `architecture.md` correctly specify expected behavior. The test failures were implementation bugs, not specification gaps:

1. The "Minimum Temperature Display" scenario correctly specifies returning to minimum height
2. The "Mercury Height Calculation" scenario correctly specifies the formula
3. The "Temperature Conversion Accuracy" scenario correctly specifies conversion formulas

The bugs were:
- Missing input validation (NaN case not guarded)
- Missing precision handling (floating-point edge case)
- Build artifact left in code (hardcoded API key)

None of these indicate incorrect acceptance criteria.

---

## Summary

| Change | File | Lines | Type | Priority |
|--------|------|-------|------|----------|
| Add NaN guard clause | `app.js` | 82-88 | Bug Fix | Critical |
| Add floating-point rounding | `app.js` | 82-88 | Bug Fix | High |
| Replace API key with placeholder | `app.js` | 15 | Spec Compliance | Critical |

**Estimated Implementation Time:** 5 minutes

**Risk:** Low - changes are isolated to a single function and one constant
