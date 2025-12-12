# API Documentation

This document describes the API integration and internal functions used by RetroTherm.

## External API: OpenWeatherMap

### Endpoint

```
GET https://api.openweathermap.org/data/2.5/weather
```

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | Yes | City name (e.g., "London", "Austin, TX") |
| `appid` | string | Yes | Your OpenWeatherMap API key |

### Example Request

```
https://api.openweathermap.org/data/2.5/weather?q=London&appid=YOUR_API_KEY
```

### Response Format

```json
{
  "coord": {
    "lon": -0.1257,
    "lat": 51.5085
  },
  "weather": [...],
  "main": {
    "temp": 283.15,
    "feels_like": 282.05,
    "temp_min": 281.95,
    "temp_max": 284.25,
    "pressure": 1023,
    "humidity": 76
  },
  "name": "London",
  "sys": {
    "country": "GB"
  }
}
```

### Key Fields Used

| Field | Description |
|-------|-------------|
| `main.temp` | Temperature in Kelvin |
| `name` | City name |
| `sys.country` | Country code |

### Error Responses

| Status Code | Meaning |
|-------------|---------|
| 401 | Invalid API key |
| 404 | City not found |
| 429 | Rate limit exceeded |
| 5xx | Server error |

---

## Internal Functions

### Temperature Conversion

#### `kelvinToCelsius(kelvin)`

Converts temperature from Kelvin to Celsius.

**Parameters:**
- `kelvin` (number): Temperature in Kelvin

**Returns:** `number` - Temperature in Celsius

**Formula:** `Celsius = Kelvin - 273.15`

**Example:**
```javascript
kelvinToCelsius(293.15); // Returns: 20
```

---

#### `celsiusToFahrenheit(celsius)`

Converts temperature from Celsius to Fahrenheit.

**Parameters:**
- `celsius` (number): Temperature in Celsius

**Returns:** `number` - Temperature in Fahrenheit

**Formula:** `Fahrenheit = (Celsius × 9/5) + 32`

**Example:**
```javascript
celsiusToFahrenheit(0);  // Returns: 32
celsiusToFahrenheit(100); // Returns: 212
```

---

#### `kelvinToFahrenheit(kelvin)`

Converts temperature from Kelvin directly to Fahrenheit.

**Parameters:**
- `kelvin` (number): Temperature in Kelvin

**Returns:** `number` - Temperature in Fahrenheit

**Example:**
```javascript
kelvinToFahrenheit(273.15); // Returns: 32
```

---

### Mercury Height Calculation

#### `calculateMercuryHeight(tempCelsius)`

Calculates the mercury column height as a percentage based on temperature.

**Parameters:**
- `tempCelsius` (number): Temperature in Celsius

**Returns:** `number` - Height percentage (0-100, clamped)

**Formula:**
```
Height % = ((Current_Temp_C - Min_Temp) / Total_Range) × 100

Where:
- Min_Temp = -40°C
- Max_Temp = 50°C
- Total_Range = 90°C
```

**Examples:**
```javascript
calculateMercuryHeight(-40); // Returns: 0 (minimum)
calculateMercuryHeight(5);   // Returns: 50 (middle)
calculateMercuryHeight(50);  // Returns: 100 (maximum)
calculateMercuryHeight(100); // Returns: 100 (clamped)
```

---

### Thermometer Rendering

#### `updateThermometer(tempC)`

Updates the thermometer display with the given temperature.

**Parameters:**
- `tempC` (number): Temperature in Celsius

**Effects:**
- Updates mercury column height with CSS animation
- Adds/removes `extreme-heat` class for temperatures ≥ 50°C
- Updates temperature display values
- Triggers background color update

---

#### `resetThermometer()`

Resets the thermometer to its initial (minimum) state.

**Effects:**
- Sets mercury height to 0%
- Removes extreme heat styling
- Clears temperature display values

---

#### `updateBackground(tempC)`

Updates the page background color based on temperature.

**Parameters:**
- `tempC` (number): Temperature in Celsius

**Background Classes:**
| Temperature Range | CSS Class |
|-------------------|-----------|
| ≤ 0°C | `cold` |
| 0°C to 20°C | (neutral, no class) |
| 20°C to 35°C | `warm` |
| ≥ 35°C | `hot` |

---

### API Integration

#### `fetchWeatherData(location)`

Fetches weather data from the OpenWeatherMap API.

**Parameters:**
- `location` (string): City name (e.g., "London", "Austin, TX")

**Returns:** `Promise<Object>` - Weather data from API

**Throws:**
- `Error("City not found. Please try again.")` - 404 response
- `Error("Invalid API key. Please check your configuration.")` - 401 response
- `Error("Weather service error: {status}")` - Other errors

---

#### `processWeatherData(data)`

Processes raw API response and updates the thermometer display.

**Parameters:**
- `data` (Object): Raw API response from OpenWeatherMap

**Effects:**
- Extracts temperature from `data.main.temp`
- Converts from Kelvin to Celsius
- Updates thermometer display
- Updates location display with city and country

---

### Error Handling

#### `showError(message)`

Displays an error message to the user.

**Parameters:**
- `message` (string): Error message to display

---

#### `clearError()`

Clears any displayed error message.

---

### Event Handlers

#### `handleSearch()`

Handles weather search form submission. Called on button click or Enter key.

**Flow:**
1. Validates input (non-empty)
2. Disables search button
3. Fetches weather data
4. Updates thermometer on success
5. Shows error and resets on failure
6. Re-enables search button

---

#### `handleKeyPress(event)`

Handles keyboard events on the input field.

**Parameters:**
- `event` (KeyboardEvent): Keyboard event

**Behavior:** Triggers search when Enter key is pressed

---

### Initialization

#### `init()`

Initializes the application when the DOM is ready.

**Actions:**
1. Attaches click handler to search button
2. Attaches keypress handler to input field
3. Resets thermometer to initial state
4. Checks if API key is configured (shows warning if not)
