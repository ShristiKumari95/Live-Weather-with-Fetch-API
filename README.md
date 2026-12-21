# live Weather Dashboard

A responsive weather forecasting dashboard with fetch api website that fetches live conditions and a 5-day forecast for any city, built with vanilla HTML, CSS and JavaScript. No frameworks and no API key needed.

**Live demo:** https://live-weather-with-fetch-api-ttwl.vercel.app/

## Features

- Search any city and see its current temperature, conditions and weather icon
- 5-day forecast with daily high and low temperatures
- Page background and mood change with the weather (clear, cloudy, rain, storm, snow, fog)
- Handles every state: loading, empty input, city not found, network problem and success
- Input validation and a debounced search to protect the free API from rapid requests
- Remembers the last searched city using `localStorage`
- Responsive layout that works on phones, tablets and desktops
- Accessible basics: labelled input, live status messages, visible keyboard focus and reduced-motion support

## Tech stack

| Part | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 (Grid, Flexbox, custom properties, `backdrop-filter`) |
| Logic | JavaScript (ES6+, `fetch`, `async/await`) |
| Data | [Open-Meteo](https://open-meteo.com/) Geocoding API and Forecast API |
| Hosting | Vercel |

## How it works

1. The user submits a city name, and the input is validated.
2. The **Geocoding API** converts the city name into latitude and longitude.
3. The **Forecast API** returns the current weather and 5 days of daily data for those coordinates.
4. JavaScript builds the weather cards in the DOM and updates the page theme.

```
User input -> validate -> findCity() -> getWeather() -> render -> save to localStorage
                                \_______ any failure -> friendly error message
```

### API endpoints

```
GET https://geocoding-api.open-meteo.com/v1/search?count=1&name={city}

GET https://api.open-meteo.com/v1/forecast
    ?latitude={lat}&longitude={lon}
    &current=temperature_2m,weather_code
    &daily=weather_code,temperature_2m_max,temperature_2m_min
    &forecast_days=5&timezone=auto
```

## Error handling

- `response.ok` is checked before every JSON read, because `fetch` does not reject on HTTP errors.
- Unknown cities show a "City not found" message.
- A network failure (a `TypeError` from `fetch`) shows a separate "Network problem" message.
- Empty or too-short input is rejected before any request is made.
- `try / catch / finally` makes sure the button is always re-enabled.
- User text is rendered with `textContent` and never `innerHTML`, which prevents XSS.
- `encodeURIComponent` is used for user text placed in URLs.

## Project structure

```
weather-dashboard/
├── index.html    # Page structure
├── style.css     # Design, responsive layout and theme colours
├── script.js     # API calls, validation, rendering and state handling
└── README.md
```

## Run locally

1. Clone the repository:
   ```bash
   git clone https://github.com/ShristiKumari95/Live-Weather-with-Fetch-API.git
cd Live-Weather-with-Fetch-API
   ```
2. Open the folder in VS Code and start it with the **Live Server** extension (right-click `index.html`, then **Open with Live Server**).
   You can also open `index.html` directly in a browser.

An internet connection is required for the weather data and the Google Fonts.

## What I learned

- Calling REST APIs with `fetch` and `async/await`
- Chaining dependent requests (city lookup, then forecast)
- Parsing JSON and rendering it with dynamic DOM injection
- Designing loading, empty, error and success states
- Debouncing and validating user input
- Building a responsive, theme-aware UI with CSS Grid and Flexbox

## Possible improvements

- Search suggestions while typing (debounced)
- Temperature unit toggle (°C / °F)
- Hourly forecast, wind and humidity
- Use of the browser's location for a one-click local forecast

## Credits

Weather data by [Open-Meteo](https://open-meteo.com/) (free for non-commercial use). Fonts: Instrument Serif and Manrope from Google Fonts.
## Author

**Shristi Kumari**

B.Tech Computer Science Engineering

GitHub: [ShristiKumari95](https://github.com/ShristiKumari95)