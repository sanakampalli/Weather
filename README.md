# SkyFlow // Premium Weather Dashboard

SkyFlow is a modern, responsive, and highly interactive Weather Dashboard built with HTML, CSS, and vanilla JavaScript. Designed with a gorgeous glassmorphic interface, it fetches real-time data from public APIs (such as WeatherAPI.com and OpenWeatherMap) or runs in a robust, seed-based offline Mock Mode out of the box.

## 🚀 Features

- 🌍 **Multi-Source Location Search**: Look up locations by City Name, State, Country, or Zip Code. Includes search suggestions, press Enter to search, and recent searches history.
- 📍 **Smart Geolocation**: Uses the browser's Geolocation API to detect your current position, display local weather conditions, and handle permissions seamlessly.
- 🌙 **Theme & Units Toggle**: Toggle between Light Mode and Dark Mode, and Celsius (°C) and Fahrenheit (°F). Preferences persist automatically in Local Storage.
- 📊 **Rich Weather Metrics**:
  - Feels like temperature, humidity, visibility, air pressure, dew point, cloud coverage.
  - Sunrise, Sunset, and Day Length indicators.
  - Wind details featuring speed, gust speed, and a spinning interactive CSS compass.
  - Rain & Snow information (probability, volume, snowfall depths).
- 📅 **Forecast Grids**:
  - 24-Hour hourly forecast scrollable panel.
  - 7-Day weather forecasts including high/low ranges, icons, and descriptions.
- 🌍 **Interactive Weather Map**: Fully functional mapping card powered by Leaflet.js with temperature, precipitation, wind, and cloud layer toggles.
- 🌦️ **Dynamic Backgrounds & Particles**: Automatically changes background gradients based on active weather states (Sunny, Cloudy, Snowy, Rainy, Thunderstorm, Mist, Night) with custom CSS particles (falling rain, drifting snowflakes, floating mist, glowing stars, and random lightning flashes).
- ❤️ **Favorites Manager**: Bookmarks your favorite cities, saves them using Local Storage, and displays them in a sliding side panel.
- 🔔 **Weather Alerts Banner**: Renders active, severe weather warnings (Thunderstorm Warnings, Heat Waves, Heavy Rain alerts, etc.).
- 🔄 **Auto-Refresh**: Automatically refreshes the loaded location every 10 minutes.
- 📤 **Share Summary**: Instantly copies a beautifully formatted summary (complete with weather emojis) to the clipboard.

## 📁 Directory Structure

```
Weather-Dashboard/
│
├── index.html          # Core layout, modals, sidebars
├── style.css           # Premium glassmorphic stylesheets & particle keyframes
├── script.js           # App controller, DOM bindings, Geolocation, & Map handlers
│
├── assets/             # Assets subdirectory
│   ├── icons/
│   ├── images/
│   ├── backgrounds/
│   └── animations/
│
├── api/
│   └── weather.js      # Normalized Weather Service (WeatherAPI, OpenWeatherMap, Mock)
│
└── README.md           # Documentation
```

## 🛠️ Setup & Usage

1. **Open Locally**:
   Double-click the `index.html` file or run a local development server (like VS Code Live Server or python's `http.server`) in the directory:
   ```bash
   # Using Python
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your web browser.

2. **Choose API Type**:
   - By default, SkyFlow runs in **Mock Mode** using seeded random profiles so that searching for a city or GPS coordinates works instantly without copy-pasting API keys.
   - Click the gear icon (`⚙`) in the header to enter your API keys:
     - **WeatherAPI.com**: Get a free API Key from [WeatherAPI](https://www.weatherapi.com/) to unlock real current, forecast, autocomplete suggestions, and severe alert endpoints.
     - **OpenWeatherMap**: Get a free key from [OpenWeatherMap](https://openweathermap.org/) to pull weather details and render real weather map layer tiles (Temp, Rain, Wind, Clouds) directly on the Leaflet map card!
   - Click **Save Changes** to reload.

## 🎨 Theme & Glassmorphism System

The design is built entirely on custom CSS property values supporting:
- Frosted cards: `backdrop-filter: blur(16px)` with thin semi-transparent white borders.
- Soft violet/cyan neon glowing dropshadows (`rgba(0, 242, 254, 0.15)`).
- Micro-animations:
  - `.rain-drop` CSS classes sliding down under `@keyframes fall`.
  - `.snowflake` drifting side-to-side and descending.
  - `.compass .needle` spinning smoothly with 3D easing.
