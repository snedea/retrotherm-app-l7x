# RetroTherm Weather App

A skeuomorphic weather application that displays current temperature using a beautifully rendered digital thermometer with dual Celsius and Fahrenheit scales.

![RetroTherm Preview](https://img.shields.io/badge/Version-1.0.0-blue) ![License](https://img.shields.io/badge/License-MIT-green) ![Vanilla JS](https://img.shields.io/badge/Vanilla-JavaScript-yellow)

## Overview

RetroTherm is a single-page web application that retrieves current weather conditions for any location and visualizes the temperature using a realistic mercury thermometer. The thermometer features:

- **Skeuomorphic Design**: A glass tube with a mercury bulb that mimics traditional thermometers
- **Dual Temperature Scales**: Celsius (left) and Fahrenheit (right) displayed simultaneously
- **Animated Mercury Column**: Smooth transitions when temperature updates
- **Context-Aware Background**: Background color changes based on temperature (cold, warm, hot)
- **Extreme Heat Visualization**: Pulsing red mercury effect for temperatures at or above 50°C

## Features

- Search weather by city name (e.g., "London", "Austin, TX", "Tokyo")
- Real-time weather data from OpenWeatherMap API
- Temperature range: -40°C to 50°C (-40°F to 122°F)
- Fully responsive design for desktop, tablet, and mobile
- Accessible with ARIA labels and keyboard navigation
- Error handling with user-friendly messages

## Demo

Enter a city name in the search bar and click "Check Weather" to see the thermometer animate to the current temperature.

## Installation

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- An OpenWeatherMap API key (free tier available)

### Setup

1. **Clone or download the repository**
   ```bash
   git clone <repository-url>
   cd retrotherm-app
   ```

2. **Get an OpenWeatherMap API Key**
   - Visit [OpenWeatherMap](https://openweathermap.org/api)
   - Sign up for a free account
   - Navigate to "API Keys" in your account dashboard
   - Copy your API key

3. **Configure the API Key**

   Open `app.js` and replace the API key placeholder:
   ```javascript
   // Line 15 in app.js
   const API_KEY = 'YOUR_API_KEY_HERE';
   ```

4. **Open the application**

   Simply open `index.html` in your web browser:
   ```bash
   # macOS
   open index.html

   # Windows
   start index.html

   # Linux
   xdg-open index.html
   ```

   Or serve it with any local server:
   ```bash
   # Using Python
   python -m http.server 8000

   # Using Node.js (npx)
   npx serve .

   # Using PHP
   php -S localhost:8000
   ```

## Usage

### Basic Usage

1. Enter a city name in the search bar
   - Examples: "London", "New York", "Paris", "Tokyo", "Austin, TX"
2. Click the "Check Weather" button or press Enter
3. Watch the thermometer animate to display the current temperature
4. View temperature readings in both Celsius and Fahrenheit

### Keyboard Navigation

- **Tab**: Navigate between input field and button
- **Enter**: Submit search when input field is focused

### Error Handling

The application handles various error scenarios:

| Error | Message Displayed |
|-------|-------------------|
| Empty search | "Please enter a city name." |
| City not found | "City not found. Please try again." |
| Invalid API key | "Invalid API key. Please check your configuration." |
| API error | "Weather service error: [status code]" |

## Project Structure

```
retrotherm-app/
├── index.html      # Main HTML structure
├── styles.css      # Skeuomorphic styling and animations
├── app.js          # Application logic and API integration
└── README.md       # This documentation
```

## Technical Details

### Temperature Conversion

The application converts temperatures using these formulas:

```
Celsius = Kelvin - 273.15
Fahrenheit = (Celsius × 9/5) + 32
```

### Mercury Height Calculation

The mercury column height is calculated as a percentage:

```
Height % = ((Current_Temp_C - Min_Temp) / Total_Range) × 100

Where:
- Min_Temp = -40°C
- Max_Temp = 50°C
- Total_Range = 90°C
```

### API Integration

- **API**: OpenWeatherMap Current Weather Data
- **Endpoint**: `https://api.openweathermap.org/data/2.5/weather`
- **Method**: GET
- **Parameters**: `q` (location), `appid` (API key)

### Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Customization

### Thermometer Dimensions

Modify CSS custom properties in `styles.css`:

```css
:root {
    --tube-height: 400px;    /* Height of the glass tube */
    --tube-width: 40px;      /* Width of the glass tube */
    --bulb-size: 70px;       /* Size of the mercury bulb */
}
```

### Color Scheme

Customize colors in `styles.css`:

```css
:root {
    --mercury-red: #e63946;           /* Mercury color */
    --background-neutral: #2c3e50;    /* Default background */
    --background-cold: #1a3a5c;       /* Cold weather background */
    --background-hot: #6b2020;        /* Hot weather background */
}
```

## Testing

The application can be tested manually using the following scenarios:

1. **Successful Weather Lookup**: Search for "Tokyo" - thermometer should animate to current temperature
2. **Freezing Point Test**: Search for a cold city - verify 0°C aligns with 32°F
3. **Invalid Location**: Search for "NotARealCity123" - should show error message
4. **Extreme Heat**: Search for "Death Valley" in summer - mercury should reach maximum height

## API Rate Limits

The free tier of OpenWeatherMap allows:
- 60 calls per minute
- 1,000,000 calls per month

For production use, consider upgrading to a paid plan.

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Use ES6+ JavaScript features
- Follow existing naming conventions
- Add JSDoc comments for new functions
- Test changes across different browsers

## License

This project is licensed under the MIT License - see below for details:

```
MIT License

Copyright (c) 2024 RetroTherm

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Acknowledgments

- Weather data provided by [OpenWeatherMap](https://openweathermap.org/)
- Inspired by classic mercury thermometer designs
- Built with vanilla HTML, CSS, and JavaScript

## Support

If you encounter any issues or have questions:

1. Check the [Issues](../../issues) section for existing problems
2. Create a new issue with detailed information about the problem
3. Include browser version and any error messages

---

Made with care for weather enthusiasts everywhere.
