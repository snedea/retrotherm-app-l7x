/**
 * RetroTherm Weather App
 *
 * A skeuomorphic thermometer that displays current weather conditions
 * with dual Celsius/Fahrenheit scales.
 *
 * Uses OpenWeatherMap API for weather data.
 */

// ============================================================================
// Configuration
// ============================================================================

// API Key - Replace with your OpenWeatherMap API key
const API_KEY = 'c4b27d06b0817cd09f83aa58745fda97';

// OpenWeatherMap API endpoint
const API_ENDPOINT = 'https://api.openweathermap.org/data/2.5/weather';

// Temperature range constants (from spec section 4.2)
const MIN_TEMP_CELSIUS = -40;
const MAX_TEMP_CELSIUS = 50;
const TEMP_RANGE = MAX_TEMP_CELSIUS - MIN_TEMP_CELSIUS; // 90 degrees

// ============================================================================
// DOM Elements
// ============================================================================

const locationInput = document.getElementById('location-input');
const searchButton = document.getElementById('search-button');
const errorMessage = document.getElementById('error-message');
const locationDisplay = document.getElementById('location-display');
const mercuryColumn = document.getElementById('mercury-column');
const tempCelsius = document.getElementById('temp-celsius');
const tempFahrenheit = document.getElementById('temp-fahrenheit');

// ============================================================================
// Temperature Conversion Functions
// ============================================================================

/**
 * Convert Kelvin to Celsius
 * Formula: Celsius = Kelvin - 273.15
 * @param {number} kelvin - Temperature in Kelvin
 * @returns {number} Temperature in Celsius
 */
function kelvinToCelsius(kelvin) {
    return kelvin - 273.15;
}

/**
 * Convert Celsius to Fahrenheit
 * Formula: Fahrenheit = (Celsius * 9/5) + 32
 * @param {number} celsius - Temperature in Celsius
 * @returns {number} Temperature in Fahrenheit
 */
function celsiusToFahrenheit(celsius) {
    return (celsius * 9 / 5) + 32;
}

/**
 * Convert Kelvin to Fahrenheit
 * @param {number} kelvin - Temperature in Kelvin
 * @returns {number} Temperature in Fahrenheit
 */
function kelvinToFahrenheit(kelvin) {
    const celsius = kelvinToCelsius(kelvin);
    return celsiusToFahrenheit(celsius);
}

// ============================================================================
// Mercury Height Calculation
// ============================================================================

/**
 * Calculate the mercury column height percentage based on temperature
 * Formula: ((Current_Temp_C - Min_Temp) / Total_Range) * 100%
 *
 * @param {number} tempCelsius - Temperature in Celsius
 * @returns {number} Height percentage (0-100, clamped)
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
// Thermometer Rendering
// ============================================================================

/**
 * Update the thermometer display with the given temperature
 * @param {number} tempC - Temperature in Celsius
 */
function updateThermometer(tempC) {
    const tempF = celsiusToFahrenheit(tempC);
    const heightPercent = calculateMercuryHeight(tempC);

    // Update mercury column height with animation (CSS transition handles smoothness)
    mercuryColumn.style.height = `${heightPercent}%`;

    // Handle extreme heat visualization (50°C or higher)
    if (tempC >= MAX_TEMP_CELSIUS) {
        mercuryColumn.classList.add('extreme-heat');
    } else {
        mercuryColumn.classList.remove('extreme-heat');
    }

    // Update temperature display
    tempCelsius.textContent = `${tempC.toFixed(1)}°C`;
    tempFahrenheit.textContent = `${tempF.toFixed(1)}°F`;

    // Update background based on temperature
    updateBackground(tempC);
}

/**
 * Reset thermometer to minimum position
 */
function resetThermometer() {
    mercuryColumn.style.height = '0%';
    mercuryColumn.classList.remove('extreme-heat');
    tempCelsius.textContent = '';
    tempFahrenheit.textContent = '';
}

/**
 * Update background color based on temperature (context-aware)
 * @param {number} tempC - Temperature in Celsius
 */
function updateBackground(tempC) {
    document.body.classList.remove('cold', 'warm', 'hot');

    if (tempC <= 0) {
        document.body.classList.add('cold');
    } else if (tempC >= 35) {
        document.body.classList.add('hot');
    } else if (tempC >= 20) {
        document.body.classList.add('warm');
    }
    // Neutral background for temperatures between 0 and 20
}

// ============================================================================
// API Integration
// ============================================================================

/**
 * Fetch weather data from OpenWeatherMap API
 * @param {string} location - City name (e.g., "London", "Austin, TX")
 * @returns {Promise<Object>} Weather data from API
 * @throws {Error} If city not found or API error
 */
async function fetchWeatherData(location) {
    const url = `${API_ENDPOINT}?q=${encodeURIComponent(location)}&appid=${API_KEY}`;

    const response = await fetch(url);

    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('City not found. Please try again.');
        } else if (response.status === 401) {
            throw new Error('Invalid API key. Please check your configuration.');
        } else {
            throw new Error(`Weather service error: ${response.status}`);
        }
    }

    return response.json();
}

/**
 * Process weather data and update the thermometer
 * @param {Object} data - Raw API response from OpenWeatherMap
 */
function processWeatherData(data) {
    // Extract temperature in Kelvin from API response
    const tempKelvin = data.main.temp;

    // Convert to Celsius using spec formula
    const tempC = kelvinToCelsius(tempKelvin);

    // Update the thermometer display
    updateThermometer(tempC);

    // Display location information
    const locationName = data.name;
    const country = data.sys.country;
    locationDisplay.textContent = `${locationName}, ${country}`;
}

// ============================================================================
// Error Handling
// ============================================================================

/**
 * Display an error message to the user
 * @param {string} message - Error message to display
 */
function showError(message) {
    errorMessage.textContent = message;
    locationDisplay.textContent = '';
}

/**
 * Clear any displayed error message
 */
function clearError() {
    errorMessage.textContent = '';
}

// ============================================================================
// Event Handlers
// ============================================================================

/**
 * Handle weather search submission
 */
async function handleSearch() {
    const location = locationInput.value.trim();

    // Validate input
    if (!location) {
        showError('Please enter a city name.');
        return;
    }

    // Clear previous errors
    clearError();

    // Disable button during API call to prevent double-submission
    searchButton.disabled = true;
    searchButton.textContent = 'Loading...';

    try {
        // Fetch weather data asynchronously (FR-02)
        const data = await fetchWeatherData(location);

        // Process and display the data (FR-03, FR-04)
        processWeatherData(data);

    } catch (error) {
        // Handle errors (FR-06)
        showError(error.message);

        // Reset thermometer to minimum position on error
        resetThermometer();

    } finally {
        // Re-enable button
        searchButton.disabled = false;
        searchButton.textContent = 'Check Weather';
    }
}

/**
 * Handle Enter key press in input field
 * @param {KeyboardEvent} event - Keyboard event
 */
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        handleSearch();
    }
}

// ============================================================================
// Initialization
// ============================================================================

/**
 * Initialize the application
 */
function init() {
    // Attach event listeners
    searchButton.addEventListener('click', handleSearch);
    locationInput.addEventListener('keypress', handleKeyPress);

    // Set initial thermometer state (minimum position)
    resetThermometer();

    // Check if API key is configured
    if (API_KEY === '[INSERT_API_KEY_HERE]') {
        showError('Please configure your OpenWeatherMap API key in app.js');
    }
}

// Run initialization when DOM is ready
document.addEventListener('DOMContentLoaded', init);
