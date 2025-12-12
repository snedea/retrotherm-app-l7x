# Architecture: RetroTherm Weather App

## Source
**Built from specification file(s):** RetroTherm Weather App.docx
**Mode:** Spec Extraction (no design decisions made)

## Problem Statement
Build a single-page web application that allows users to retrieve current weather conditions for a specific location and visualizes the temperature using a digital representation of a traditional mercury thermometer. The thermometer is skeuomorphic and displays both Celsius and Fahrenheit scales simultaneously.

## Constraints
- Single-page web interface (from spec section 1.1)
- Must use OpenWeatherMap API for weather data (from spec section 1.1)
- API key must be configurable via `const API_KEY = '[INSERT_API_KEY_HERE]'` (from spec section 4.1)
- Temperature range fixed at -40°C to 50°C (from spec section 4.2)
- Must display dual scales: Celsius (left) and Fahrenheit (right) (from spec section 2.2)

## Technology Stack
- **Language:** JavaScript (explicitly shown in spec section 4.1)
- **Framework:** Not specified - using vanilla HTML/CSS/JavaScript (minimal default for single-page app)
- **Database:** None required (client-side only app)
- **External API:** OpenWeatherMap Current Weather Data API
  - Endpoint: `https://api.openweathermap.org/data/2.5/weather`
  - Method: GET

## System Architecture

The spec describes a client-side single-page application with the following flow:

```
[User Input] -> [Location Search Bar]
                       |
                       v
              [API Request Handler]
                       |
                       v
         [OpenWeatherMap API (External)]
                       |
                       v
              [Data Conversion Layer]
              (Kelvin -> Celsius/Fahrenheit)
                       |
                       v
         [Thermometer Rendering Engine]
         (Height calculation + animation)
                       |
                       v
              [Visual Display]
              (Skeuomorphic thermometer)
```

### Component Diagram

From spec section 2.2, the thermometer component consists of:
- **Glass Tube:** Rounded, semi-transparent container
- **Bulb:** Round reservoir at bottom filled with red "liquid"
- **Mercury Column:** Red bar that rises/falls within tube (animated)
- **Dual Scales:** Tick marks and numbers - Celsius (°C) on left, Fahrenheit (°F) on right

## File Structure
Not specified - Builder will determine appropriate structure for a single-page web application.

## Module Specifications

### Thermometer Logic (from spec section 4.2)

```
Min_Temp = -40°C
Max_Temp = 50°C
Total_Range = 90 degrees

Current_Temp_C = (Kelvin - 273.15)
Height_Percentage = ((Current_Temp_C - Min_Temp) / Total_Range) * 100%
```

### Functional Requirements (from spec section 3)

| ID | Requirement | Description |
|----|-------------|-------------|
| FR-01 | Location Input | Users can enter a city name (e.g., "London", "Austin, TX") |
| FR-02 | API Integration | System requests weather data from OpenWeatherMap using the provided API key |
| FR-03 | Data Conversion | System converts the API response (Kelvin) to Celsius and Fahrenheit |
| FR-04 | Visual Rendering | The thermometer "mercury" height updates to reflect the current temperature |
| FR-05 | Scale Calibration | The thermometer shall support a fixed range (-40°C to +50°C) to map pixels to degrees |
| FR-06 | Error Handling | If the city is not found, a user-friendly error message is displayed |

## Data Models

### API Response (from OpenWeatherMap)
Temperature is returned in Kelvin and must be converted:
- Celsius: `Kelvin - 273.15`
- Fahrenheit: `(Kelvin - 273.15) * 9/5 + 32`

## Implementation Steps
Not specified - follow spec requirements in order of priority (FR-01 through FR-06).

## Testing Strategy
Not specified - using manual testing against Gherkin scenarios (minimal default).

## Non-Functional Requirements (from spec section 5)

- **Performance:** API calls must execute asynchronously to prevent UI freezing
- **Responsiveness:** Thermometer graphic must scale appropriately on mobile devices
- **Aesthetics:** Design must use high-contrast text for readability against thermometer background

## UI Design Requirements (from spec section 2.1)

- Thermometer component centered on screen
- Search bar placed either above or below thermometer
- Background should be neutral or context-aware (changing based on weather conditions)
- Thermometer must remain the focal point

## Acceptance Criteria (Gherkin)

```gherkin
Feature: Weather Retrieval and Display
  As a user interested in the weather
  I want to see the temperature displayed on a traditional thermometer
  So that I can visualize how hot or cold it is in both Celsius and Fahrenheit

  Scenario: Successful Weather Lookup
    Given the RetroTherm application is loaded
    And the OpenWeatherMap API key is configured
    When I enter "Tokyo" into the location search bar
    And I click the "Check Weather" button
    Then the application should make a GET request to the weather API
    And the numerical temperature should appear on the screen
    And the red mercury column inside the thermometer should animate to the correct height

  Scenario: Visual Thermometer Scaling at Freezing Point
    Given the current temperature is 0°C (freezing)
    When the thermometer renders the temperature
    Then the top of the red mercury column should align exactly with the 0°C tick mark on the left scale
    And the top of the red mercury column should align with the 32°F tick mark on the right scale

  Scenario: Handling Invalid Locations
    Given I am on the main screen
    When I enter an invalid city name like "NotARealCity123"
    And I submit the search
    Then the mercury column should remain at the bottom (minimum position)
    And an error message saying "City not found. Please try again." should be displayed

  Scenario: Extreme Heat Visualization
    Given I search for "Death Valley"
    And the returned temperature is 50°C (122°F) or higher
    When the thermometer updates
    Then the mercury column should rise to the maximum height of the tube
    And the mercury color should turn a brighter red or pulse to indicate extreme heat

  Scenario: Temperature Conversion Accuracy
    Given the API returns a temperature in Kelvin
    When the application processes the response
    Then it should correctly convert Kelvin to Celsius using (Kelvin - 273.15)
    And it should correctly convert to Fahrenheit using (Celsius * 9/5 + 32)

  Scenario: Mercury Height Calculation
    Given the temperature range is -40°C to 50°C (90 degree range)
    When the API returns a temperature of 5°C
    Then the mercury height should be calculated as ((5 - (-40)) / 90) * 100 = 50%
    And the mercury column should fill 50% of the tube height

  Scenario: Minimum Temperature Display
    Given the returned temperature is -40°C or lower
    When the thermometer updates
    Then the mercury column should be at the minimum height (bottom of tube)

  Scenario: Location Input with City and State
    Given I am on the main screen
    When I enter "Austin, TX" into the location search bar
    And I click the "Check Weather" button
    Then the application should successfully retrieve weather for Austin, Texas
```

## Spec Issues Identified

| Issue | Location in Spec | Impact |
|-------|------------------|--------|
| Scale range inconsistency | Section 4.2 says -40°C to 50°C, FR-05 says -50°C to +50°C | Using -40°C to 50°C as defined in calculation section (more specific) |
| Search bar placement ambiguous | Section 2.1 says "above or below" | Builder must decide placement |

## Defaults Applied

| Section | Default Applied | Reason |
|---------|-----------------|--------|
| Framework | Vanilla HTML/CSS/JavaScript | Spec shows JavaScript but no framework specified; single-page app is simplest with vanilla |
| File Structure | To be determined by Builder | Spec does not define file organization |
| Testing Strategy | Manual testing against Gherkin | Spec does not specify automated testing approach |
