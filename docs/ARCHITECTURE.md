# Architecture Overview

This document describes the architecture and design of the RetroTherm Weather App.

## System Overview

RetroTherm is a client-side single-page application (SPA) built with vanilla HTML, CSS, and JavaScript. It fetches weather data from the OpenWeatherMap API and displays temperature using a skeuomorphic thermometer visualization.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         User Interface                          │
│  ┌──────────────────┐  ┌──────────────────────────────────────┐ │
│  │   Search Bar     │  │        Thermometer Display           │ │
│  │  ┌────────────┐  │  │  ┌────────┐ ┌────────┐ ┌────────┐   │ │
│  │  │   Input    │  │  │  │Celsius │ │ Glass  │ │Fahren- │   │ │
│  │  └────────────┘  │  │  │ Scale  │ │  Tube  │ │  heit  │   │ │
│  │  ┌────────────┐  │  │  │        │ │  +     │ │ Scale  │   │ │
│  │  │   Button   │  │  │  │        │ │Mercury │ │        │   │ │
│  │  └────────────┘  │  │  └────────┘ └────────┘ └────────┘   │ │
│  └──────────────────┘  └──────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Application Logic (app.js)                  │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │  Event Handlers │  │   API Client    │  │  Temperature    │  │
│  │  - handleSearch │  │ - fetchWeather  │  │   Converter     │  │
│  │  - handleKey    │  │   Data          │  │ - K→C, C→F      │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐  │
│  │   Thermometer   │  │    Background   │  │  Error Handler  │  │
│  │    Renderer     │  │    Controller   │  │  - showError    │  │
│  │ - updateThermo  │  │ - updateBg      │  │  - clearError   │  │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                    External API (OpenWeatherMap)                 │
│                                                                  │
│   GET /data/2.5/weather?q={city}&appid={key}                    │
│                                                                  │
│   Response: { main: { temp: <Kelvin> }, name, sys: { country }} │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

```
1. User enters city name
           │
           ▼
2. handleSearch() validates input
           │
           ▼
3. fetchWeatherData() calls OpenWeatherMap API
           │
           ▼
4. API returns temperature in Kelvin
           │
           ▼
5. processWeatherData() extracts temp
           │
           ▼
6. kelvinToCelsius() converts to Celsius
           │
           ▼
7. calculateMercuryHeight() computes % height
           │
           ▼
8. updateThermometer() animates mercury column
           │
           ▼
9. updateBackground() changes page color
```

## File Structure

```
retrotherm-app/
├── index.html          # Page structure and DOM elements
├── styles.css          # Visual styling and animations
├── app.js              # Application logic
├── README.md           # Project documentation
└── docs/               # Additional documentation
    ├── API.md          # API and function reference
    └── ARCHITECTURE.md # This file
```

## Component Breakdown

### HTML Structure (index.html)

| Section | Purpose |
|---------|---------|
| `.search-section` | Contains title, input, button, error/location display |
| `.thermometer-container` | Houses scales and thermometer |
| `.scale-celsius` | Left-side Celsius tick marks (-40 to 50) |
| `.thermometer` | Glass tube, mercury column, and bulb |
| `.scale-fahrenheit` | Right-side Fahrenheit tick marks (-40 to 122) |
| `.temperature-display` | Shows numeric temperature values |

### CSS Architecture (styles.css)

| Layer | Description |
|-------|-------------|
| **Reset** | Box-sizing, margin/padding reset |
| **Variables** | Custom properties for dimensions, colors |
| **Layout** | Flexbox-based centering and alignment |
| **Components** | Search bar, thermometer, scales, display |
| **States** | Background color changes (cold/warm/hot) |
| **Animations** | Mercury transitions, extreme heat pulse |
| **Responsive** | Media queries for tablet/mobile |

### JavaScript Modules (app.js)

| Module | Functions | Purpose |
|--------|-----------|---------|
| **Configuration** | Constants | API key, endpoint, temp range |
| **DOM Elements** | Selectors | Cached element references |
| **Temperature** | kelvinToCelsius, celsiusToFahrenheit | Unit conversion |
| **Mercury** | calculateMercuryHeight | Height percentage calc |
| **Rendering** | updateThermometer, resetThermometer | Visual updates |
| **API** | fetchWeatherData, processWeatherData | Data fetching |
| **Errors** | showError, clearError | User feedback |
| **Events** | handleSearch, handleKeyPress | User interaction |
| **Init** | init | App bootstrap |

## Design Decisions

### Why Vanilla JavaScript?

- **Simplicity**: No build tools or dependencies required
- **Performance**: Minimal overhead, fast load times
- **Learning**: Easy to understand and modify
- **Portability**: Works anywhere without npm/node

### Why Skeuomorphic Design?

- **Familiarity**: Users instantly recognize the thermometer metaphor
- **Engagement**: Visual appeal encourages interaction
- **Dual Scales**: Natural fit for showing two temperature systems

### Temperature Range (-40°C to 50°C)

- **Lower Bound**: -40°C is where Celsius and Fahrenheit converge
- **Upper Bound**: 50°C covers most extreme heat scenarios
- **Range**: 90 degrees provides good visual resolution

### CSS Custom Properties

Using CSS variables allows:
- Easy theme customization
- Responsive dimension adjustments
- Consistent color scheme management

## Responsive Design

| Breakpoint | Changes |
|------------|---------|
| > 600px | Full-size thermometer, horizontal search bar |
| 400-600px | Reduced thermometer, stacked search |
| < 400px | Compact thermometer, smaller fonts |

## Performance Considerations

1. **Async API calls**: Non-blocking fetch prevents UI freeze
2. **CSS animations**: Hardware-accelerated transitions
3. **Cached selectors**: DOM elements queried once at init
4. **Minimal reflows**: Updates batched where possible

## Security Notes

1. **API Key**: Currently embedded in client-side code (visible in source)
2. **Input Validation**: Location input is URL-encoded before API call
3. **No Local Storage**: No sensitive data persisted locally

## Future Enhancements

Potential improvements not in current scope:

- Server-side API proxy (to hide API key)
- Geolocation support (detect user's location)
- Weather icons/descriptions
- Historical temperature graphs
- Multiple location comparison
- Dark mode toggle
