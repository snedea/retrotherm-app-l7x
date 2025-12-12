/**
 * RetroTherm Test Suite
 *
 * Tests the core logic functions extracted from app.js
 * Run with: node test-runner.js
 */

// ============================================================================
// Extract core functions from app.js for testing
// ============================================================================

// Temperature range constants (from spec section 4.2)
const MIN_TEMP_CELSIUS = -40;
const MAX_TEMP_CELSIUS = 50;
const TEMP_RANGE = MAX_TEMP_CELSIUS - MIN_TEMP_CELSIUS; // 90 degrees

/**
 * Convert Kelvin to Celsius
 * Formula: Celsius = Kelvin - 273.15
 */
function kelvinToCelsius(kelvin) {
    return kelvin - 273.15;
}

/**
 * Convert Celsius to Fahrenheit
 * Formula: Fahrenheit = (Celsius * 9/5) + 32
 */
function celsiusToFahrenheit(celsius) {
    return (celsius * 9 / 5) + 32;
}

/**
 * Convert Kelvin to Fahrenheit
 */
function kelvinToFahrenheit(kelvin) {
    const celsius = kelvinToCelsius(kelvin);
    return celsiusToFahrenheit(celsius);
}

/**
 * Calculate the mercury column height percentage based on temperature
 * Formula: ((Current_Temp_C - Min_Temp) / Total_Range) * 100%
 */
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

// ============================================================================
// Test Framework (minimal, no external dependencies)
// ============================================================================

let testsPassed = 0;
let testsFailed = 0;
const failures = [];
const results = [];

function test(name, category, fn) {
    try {
        fn();
        testsPassed++;
        results.push({ name, category, status: 'PASS', error: null });
        console.log(`  ✅ ${name}`);
    } catch (error) {
        testsFailed++;
        const failure = { name, category, status: 'FAIL', error: error.message };
        failures.push(failure);
        results.push(failure);
        console.log(`  ❌ ${name}`);
        console.log(`     Error: ${error.message}`);
    }
}

function assertEqual(actual, expected, message = '') {
    if (actual !== expected) {
        throw new Error(`${message}\n     Expected: ${expected}\n     Actual: ${actual}`);
    }
}

function assertApproxEqual(actual, expected, tolerance = 0.01, message = '') {
    if (Math.abs(actual - expected) > tolerance) {
        throw new Error(`${message}\n     Expected: ~${expected} (±${tolerance})\n     Actual: ${actual}`);
    }
}

function assertTrue(condition, message = '') {
    if (!condition) {
        throw new Error(`Expected true but got false. ${message}`);
    }
}

function assertFalse(condition, message = '') {
    if (condition) {
        throw new Error(`Expected false but got true. ${message}`);
    }
}

// ============================================================================
// Test Suites
// ============================================================================

console.log('\n🌡️  RetroTherm Test Suite\n');
console.log('=' .repeat(60) + '\n');

// ---------------------------------------------------------------------------
// HAPPY PATH TESTS
// ---------------------------------------------------------------------------
console.log('📋 HAPPY PATH TESTS\n');

test('kelvin_to_celsius_converts_standard_temperature', 'Happy Path', () => {
    // 273.15 K = 0°C (freezing point of water)
    const result = kelvinToCelsius(273.15);
    assertApproxEqual(result, 0, 0.01, 'Freezing point conversion');
});

test('kelvin_to_celsius_converts_boiling_point', 'Happy Path', () => {
    // 373.15 K = 100°C (boiling point of water)
    const result = kelvinToCelsius(373.15);
    assertApproxEqual(result, 100, 0.01, 'Boiling point conversion');
});

test('celsius_to_fahrenheit_converts_freezing_point', 'Happy Path', () => {
    // 0°C = 32°F
    const result = celsiusToFahrenheit(0);
    assertApproxEqual(result, 32, 0.01, 'Freezing point F conversion');
});

test('celsius_to_fahrenheit_converts_boiling_point', 'Happy Path', () => {
    // 100°C = 212°F
    const result = celsiusToFahrenheit(100);
    assertApproxEqual(result, 212, 0.01, 'Boiling point F conversion');
});

test('kelvin_to_fahrenheit_full_conversion', 'Happy Path', () => {
    // 273.15 K = 0°C = 32°F
    const result = kelvinToFahrenheit(273.15);
    assertApproxEqual(result, 32, 0.01, 'Full K to F conversion');
});

test('mercury_height_at_midpoint_temperature', 'Happy Path', () => {
    // 5°C should give 50% height per spec: ((5 - (-40)) / 90) * 100 = 50%
    const result = calculateMercuryHeight(5);
    assertApproxEqual(result, 50, 0.01, 'Midpoint height calculation');
});

test('mercury_height_at_freezing_point', 'Happy Path', () => {
    // 0°C should give: ((0 - (-40)) / 90) * 100 = 44.44%
    const result = calculateMercuryHeight(0);
    assertApproxEqual(result, 44.44, 0.1, 'Freezing point height');
});

test('mercury_height_at_room_temperature', 'Happy Path', () => {
    // 20°C should give: ((20 - (-40)) / 90) * 100 = 66.67%
    const result = calculateMercuryHeight(20);
    assertApproxEqual(result, 66.67, 0.1, 'Room temperature height');
});

console.log('');

// ---------------------------------------------------------------------------
// EDGE CASE TESTS
// ---------------------------------------------------------------------------
console.log('📋 EDGE CASE TESTS\n');

test('mercury_height_at_minimum_temp_minus40', 'Edge Cases', () => {
    // -40°C = 0% height (bottom of tube)
    const result = calculateMercuryHeight(-40);
    assertEqual(result, 0, 'Minimum temp should be 0%');
});

test('mercury_height_at_maximum_temp_50', 'Edge Cases', () => {
    // 50°C = 100% height (top of tube)
    const result = calculateMercuryHeight(50);
    assertEqual(result, 100, 'Maximum temp should be 100%');
});

test('mercury_height_clamped_below_minimum', 'Edge Cases', () => {
    // -50°C should clamp to 0% (below range)
    const result = calculateMercuryHeight(-50);
    assertEqual(result, 0, 'Below min temp should clamp to 0%');
});

test('mercury_height_clamped_above_maximum', 'Edge Cases', () => {
    // 60°C should clamp to 100% (above range)
    const result = calculateMercuryHeight(60);
    assertEqual(result, 100, 'Above max temp should clamp to 100%');
});

test('kelvin_to_celsius_handles_absolute_zero', 'Edge Cases', () => {
    // 0 K = -273.15°C
    const result = kelvinToCelsius(0);
    assertApproxEqual(result, -273.15, 0.01, 'Absolute zero conversion');
});

test('celsius_to_fahrenheit_at_minus40_convergence', 'Edge Cases', () => {
    // -40°C = -40°F (the scales meet)
    const result = celsiusToFahrenheit(-40);
    assertApproxEqual(result, -40, 0.01, 'C/F convergence point');
});

test('mercury_height_with_decimal_temperature', 'Edge Cases', () => {
    // 5.5°C should give: ((5.5 - (-40)) / 90) * 100 = 50.56%
    const result = calculateMercuryHeight(5.5);
    assertApproxEqual(result, 50.56, 0.1, 'Decimal temperature height');
});

test('kelvin_to_celsius_with_decimal_kelvin', 'Edge Cases', () => {
    // 300.5 K = 27.35°C
    const result = kelvinToCelsius(300.5);
    assertApproxEqual(result, 27.35, 0.01, 'Decimal Kelvin conversion');
});

console.log('');

// ---------------------------------------------------------------------------
// ERROR PATH TESTS (Invalid Input Handling)
// ---------------------------------------------------------------------------
console.log('📋 ERROR PATH TESTS\n');

test('kelvin_to_celsius_with_negative_kelvin_produces_result', 'Error Paths', () => {
    // Negative Kelvin is physically impossible but function doesn't validate
    // Should still return a value (no validation in function)
    const result = kelvinToCelsius(-100);
    assertApproxEqual(result, -373.15, 0.01, 'Negative K still converts');
});

test('celsius_to_fahrenheit_with_extreme_negative', 'Error Paths', () => {
    // -273.15°C (absolute zero in C)
    const result = celsiusToFahrenheit(-273.15);
    assertApproxEqual(result, -459.67, 0.01, 'Absolute zero to F');
});

test('mercury_height_with_very_large_temperature', 'Error Paths', () => {
    // 1000°C should clamp to 100%
    const result = calculateMercuryHeight(1000);
    assertEqual(result, 100, 'Extreme heat clamped to 100%');
});

test('mercury_height_with_very_small_temperature', 'Error Paths', () => {
    // -1000°C should clamp to 0%
    const result = calculateMercuryHeight(-1000);
    assertEqual(result, 0, 'Extreme cold clamped to 0%');
});

test('kelvin_handles_NaN_input', 'Error Paths', () => {
    // NaN input should produce NaN output
    const result = kelvinToCelsius(NaN);
    assertTrue(isNaN(result), 'NaN input should produce NaN');
});

test('celsius_to_fahrenheit_handles_NaN', 'Error Paths', () => {
    const result = celsiusToFahrenheit(NaN);
    assertTrue(isNaN(result), 'NaN Celsius produces NaN Fahrenheit');
});

test('mercury_height_handles_NaN', 'Error Paths', () => {
    // NaN should result in clamping to 0 due to Math.max behavior
    const result = calculateMercuryHeight(NaN);
    // Math.max(0, Math.min(100, NaN)) = Math.max(0, NaN) = NaN
    // This is a potential bug! Let's see what actually happens
    assertEqual(result, 0, 'NaN should clamp to 0');
});

console.log('');

// ---------------------------------------------------------------------------
// INTEGRATION BOUNDARY TESTS
// ---------------------------------------------------------------------------
console.log('📋 INTEGRATION BOUNDARY TESTS\n');

test('full_api_response_simulation_tokyo', 'Integration Boundaries', () => {
    // Simulate API response: Tokyo at 288.15 K = 15°C
    const mockApiResponse = { main: { temp: 288.15 } };
    const tempC = kelvinToCelsius(mockApiResponse.main.temp);
    const tempF = celsiusToFahrenheit(tempC);
    const height = calculateMercuryHeight(tempC);

    assertApproxEqual(tempC, 15, 0.01, 'Tokyo temp in Celsius');
    assertApproxEqual(tempF, 59, 0.01, 'Tokyo temp in Fahrenheit');
    assertApproxEqual(height, 61.11, 0.1, 'Tokyo mercury height');
});

test('full_api_response_simulation_death_valley', 'Integration Boundaries', () => {
    // Simulate extreme heat: Death Valley at 323.15 K = 50°C
    const mockApiResponse = { main: { temp: 323.15 } };
    const tempC = kelvinToCelsius(mockApiResponse.main.temp);
    const tempF = celsiusToFahrenheit(tempC);
    const height = calculateMercuryHeight(tempC);

    assertApproxEqual(tempC, 50, 0.01, 'Death Valley temp in Celsius');
    assertApproxEqual(tempF, 122, 0.01, 'Death Valley temp in Fahrenheit');
    assertEqual(height, 100, 'Death Valley at max height');
});

test('full_api_response_simulation_arctic', 'Integration Boundaries', () => {
    // Simulate extreme cold: Arctic at 233.15 K = -40°C
    const mockApiResponse = { main: { temp: 233.15 } };
    const tempC = kelvinToCelsius(mockApiResponse.main.temp);
    const tempF = celsiusToFahrenheit(tempC);
    const height = calculateMercuryHeight(tempC);

    assertApproxEqual(tempC, -40, 0.01, 'Arctic temp in Celsius');
    assertApproxEqual(tempF, -40, 0.01, 'Arctic temp in Fahrenheit (convergence)');
    assertEqual(height, 0, 'Arctic at min height');
});

test('temperature_conversion_chain_accuracy', 'Integration Boundaries', () => {
    // Test the full conversion chain for accuracy
    // API returns Kelvin, we convert to C and F
    const kelvin = 293.15; // Should be exactly 20°C
    const celsius = kelvinToCelsius(kelvin);
    const fahrenheit = celsiusToFahrenheit(celsius);

    assertApproxEqual(celsius, 20, 0.001, 'Chain: Kelvin to Celsius');
    assertApproxEqual(fahrenheit, 68, 0.001, 'Chain: Celsius to Fahrenheit');
});

console.log('');

// ---------------------------------------------------------------------------
// STATE MUTATION TESTS
// ---------------------------------------------------------------------------
console.log('📋 STATE MUTATION TESTS\n');

test('consecutive_calculations_are_independent', 'State Mutations', () => {
    // Multiple calculations shouldn't affect each other
    const result1 = calculateMercuryHeight(0);
    const result2 = calculateMercuryHeight(50);
    const result3 = calculateMercuryHeight(0);

    assertApproxEqual(result1, 44.44, 0.1, 'First calculation');
    assertEqual(result2, 100, 'Second calculation');
    assertApproxEqual(result3, 44.44, 0.1, 'Third calculation same as first');
});

test('temperature_constants_are_immutable', 'State Mutations', () => {
    // Verify constants haven't changed
    assertEqual(MIN_TEMP_CELSIUS, -40, 'MIN_TEMP should be -40');
    assertEqual(MAX_TEMP_CELSIUS, 50, 'MAX_TEMP should be 50');
    assertEqual(TEMP_RANGE, 90, 'TEMP_RANGE should be 90');
});

test('conversion_functions_are_pure', 'State Mutations', () => {
    // Functions should return same result for same input
    const input = 300;
    const result1 = kelvinToCelsius(input);
    const result2 = kelvinToCelsius(input);
    assertEqual(result1, result2, 'Same input should give same output');
});

console.log('');

// ---------------------------------------------------------------------------
// GHERKIN SCENARIO VALIDATION
// ---------------------------------------------------------------------------
console.log('📋 ACCEPTANCE CRITERIA (GHERKIN) VALIDATION\n');

test('gherkin_temperature_conversion_accuracy', 'Acceptance Criteria', () => {
    // Scenario: Temperature Conversion Accuracy
    // Given the API returns a temperature in Kelvin (300K)
    // Then it should correctly convert to Celsius using (Kelvin - 273.15)
    // And it should correctly convert to Fahrenheit using (Celsius * 9/5 + 32)
    const kelvin = 300;
    const celsius = kelvinToCelsius(kelvin);
    const fahrenheit = celsiusToFahrenheit(celsius);

    assertApproxEqual(celsius, 26.85, 0.01, 'K-273.15 formula');
    assertApproxEqual(fahrenheit, 80.33, 0.01, 'C*9/5+32 formula');
});

test('gherkin_mercury_height_calculation_at_5C', 'Acceptance Criteria', () => {
    // Scenario: Mercury Height Calculation
    // Given the temperature range is -40°C to 50°C (90 degree range)
    // When the API returns a temperature of 5°C
    // Then the mercury height should be calculated as ((5 - (-40)) / 90) * 100 = 50%
    const tempC = 5;
    const height = calculateMercuryHeight(tempC);
    const expectedHeight = ((5 - (-40)) / 90) * 100;

    assertApproxEqual(height, expectedHeight, 0.01, 'Mercury at 50% for 5°C');
    assertApproxEqual(height, 50, 0.01, 'Mercury height is exactly 50%');
});

test('gherkin_freezing_point_alignment_0C_32F', 'Acceptance Criteria', () => {
    // Scenario: Visual Thermometer Scaling at Freezing Point
    // Given the current temperature is 0°C (freezing)
    // Then the top of the red mercury column should align with 32°F
    const tempC = 0;
    const tempF = celsiusToFahrenheit(tempC);

    assertEqual(tempF, 32, '0°C equals 32°F');
});

test('gherkin_minimum_temperature_display_minus40', 'Acceptance Criteria', () => {
    // Scenario: Minimum Temperature Display
    // Given the returned temperature is -40°C or lower
    // Then the mercury column should be at the minimum height (bottom of tube)
    const height40 = calculateMercuryHeight(-40);
    const height50 = calculateMercuryHeight(-50);

    assertEqual(height40, 0, '-40°C at minimum');
    assertEqual(height50, 0, '-50°C clamped to minimum');
});

test('gherkin_extreme_heat_at_50C_max_height', 'Acceptance Criteria', () => {
    // Scenario: Extreme Heat Visualization
    // Given the returned temperature is 50°C (122°F) or higher
    // Then the mercury column should rise to the maximum height
    const height50 = calculateMercuryHeight(50);
    const height55 = calculateMercuryHeight(55);
    const tempF = celsiusToFahrenheit(50);

    assertEqual(height50, 100, '50°C at maximum');
    assertEqual(height55, 100, '55°C clamped to maximum');
    assertEqual(tempF, 122, '50°C equals 122°F');
});

console.log('');

// ============================================================================
// Test Summary
// ============================================================================

console.log('=' .repeat(60));
console.log('\n📊 TEST SUMMARY\n');
console.log(`   Total: ${testsPassed + testsFailed}`);
console.log(`   Passed: ${testsPassed} ✅`);
console.log(`   Failed: ${testsFailed} ❌`);
console.log(`   Pass Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`);

if (failures.length > 0) {
    console.log('\n❌ FAILURES:\n');
    failures.forEach((f, i) => {
        console.log(`   ${i + 1}. ${f.name} (${f.category})`);
        console.log(`      ${f.error}\n`);
    });
}

console.log('\n' + '=' .repeat(60));

// Export results for test report generation
const testResults = {
    total: testsPassed + testsFailed,
    passed: testsPassed,
    failed: testsFailed,
    passRate: ((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1),
    results: results,
    failures: failures
};

// Output JSON for parsing
console.log('\n__TEST_RESULTS_JSON__');
console.log(JSON.stringify(testResults, null, 2));

process.exit(testsFailed > 0 ? 1 : 0);
