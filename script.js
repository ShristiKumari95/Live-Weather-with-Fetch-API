// ---------- Config: keep API URLs in one place ----------
const API = {
  geocoding: "https://geocoding-api.open-meteo.com/v1/search",
  forecast: "https://api.open-meteo.com/v1/forecast"
};
const STORAGE_KEY = "lastCity";

// ---------- DOM references ----------
const form = document.getElementById("form");
const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const statusEl = document.getElementById("status");
const currentEl = document.getElementById("current");
const forecastEl = document.getElementById("forecast");

// ---------- Weather code -> label + icon type ----------
// Codes come from the Open-Meteo documentation (WMO weather codes).
const WEATHER_CODES = {
  0: { label: "Clear", icon: "sun" },
  1: { label: "Mostly clear", icon: "sun" },
  2: { label: "Partly cloudy", icon: "cloud" },
  3: { label: "Cloudy", icon: "cloud" },
  45: { label: "Fog", icon: "fog" },
  48: { label: "Freezing fog", icon: "fog" },
  51: { label: "Light drizzle", icon: "rain" },
  53: { label: "Drizzle", icon: "rain" },
  55: { label: "Heavy drizzle", icon: "rain" },
  56: { label: "Freezing drizzle", icon: "rain" },
  57: { label: "Freezing drizzle", icon: "rain" },
  61: { label: "Light rain", icon: "rain" },
  63: { label: "Rain", icon: "rain" },
  65: { label: "Heavy rain", icon: "rain" },
  66: { label: "Freezing rain", icon: "rain" },
  67: { label: "Freezing rain", icon: "rain" },
  71: { label: "Light snow", icon: "snow" },
  73: { label: "Snow", icon: "snow" },
  75: { label: "Heavy snow", icon: "snow" },
  77: { label: "Snow grains", icon: "snow" },
  80: { label: "Rain showers", icon: "rain" },
  81: { label: "Rain showers", icon: "rain" },
  82: { label: "Heavy showers", icon: "rain" },
  85: { label: "Snow showers", icon: "snow" },
  86: { label: "Snow showers", icon: "snow" },
  95: { label: "Thunderstorm", icon: "storm" },
  96: { label: "Thunderstorm with hail", icon: "storm" },
  99: { label: "Thunderstorm with hail", icon: "storm" }
};

function describe(code) {
  return WEATHER_CODES[code] || { label: "Unknown", icon: "cloud" };
}

// ---------- Icons (static SVG markup, no user text inside) ----------
const CLOUD = '<path d="M18 40a10 10 0 0 1 2-19.8A14 14 0 0 1 47 24a8 8 0 0 1 1 16z" fill="#c9d6e0"/>';
const ICONS = {
  sun: '<circle cx="32" cy="32" r="11" fill="#f2b233"/>' +
       '<g stroke="#f2b233" stroke-width="4" stroke-linecap="round">' +
       '<path d="M32 8v8M32 48v8M8 32h8M48 32h8M15 15l5 5M44 44l5 5M49 15l-5 5M20 44l-5 5"/></g>',
  cloud: CLOUD,
  fog: CLOUD + '<g stroke="#c9d6e0" stroke-width="3" stroke-linecap="round"><path d="M14 48h36M20 55h28"/></g>',
  rain: CLOUD + '<g stroke="#6cc0f5" stroke-width="3" stroke-linecap="round"><path d="M22 46l-3 8M32 46l-3 8M42 46l-3 8"/></g>',
  snow: CLOUD + '<g fill="#7fb8e6"><circle cx="22" cy="50" r="3"/><circle cx="32" cy="54" r="3"/><circle cx="42" cy="50" r="3"/></g>',
  storm: CLOUD + '<path d="M34 42l-8 11h6l-3 9 11-13h-6z" fill="#f2b233"/>'
};

function createIcon(type) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = ICONS[type] || ICONS.cloud;
  return svg;
}

// ---------- Helpers ----------
function makeEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text; // textContent keeps user text safe
  return el;
}

function setStatus(message, type) {
  statusEl.textContent = message;
  statusEl.className = "status" + (type ? " " + type : "");
}

function setLoading(isLoading) {
  searchBtn.disabled = isLoading;
  cityInput.disabled = isLoading;
}

function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

function clearResults() {
  delete document.body.dataset.weather;
  currentEl.hidden = true;
  currentEl.replaceChildren();
  forecastEl.replaceChildren();
}

// ---------- Data layer ----------
async function findCity(name) {
  const url = API.geocoding + "?count=1&name=" + encodeURIComponent(name);
  const res = await fetch(url);
  if (!res.ok) throw new Error("The search service is not responding.");
  const data = await res.json();
  if (!data.results || !data.results.length) throw new Error("City not found. Check the spelling and try again.");
  const c = data.results[0];
  return { name: c.name, country: c.country || "", lat: c.latitude, lon: c.longitude };
}

async function getWeather(lat, lon) {
  const url = API.forecast +
    "?latitude=" + lat +
    "&longitude=" + lon +
    "&current=temperature_2m,weather_code" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
    "&forecast_days=5&timezone=auto";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not load the forecast.");
  return res.json();
}

// ---------- Rendering ----------
function renderCurrent(city, weather) {
  const info = describe(weather.current.weather_code);
  currentEl.replaceChildren();

  const text = makeEl("div");
  text.append(
    makeEl("p", "place", city.country ? city.name + ", " + city.country : city.name),
    makeEl("p", "temp", Math.round(weather.current.temperature_2m) + "\u00B0C"),
    makeEl("p", "label", info.label),
    makeEl("p", "range", "High " + Math.round(weather.daily.temperature_2m_max[0]) + "\u00B0  \u2022  Low " + Math.round(weather.daily.temperature_2m_min[0]) + "\u00B0")
  );
  document.body.dataset.weather = info.icon;

  currentEl.append(createIcon(info.icon), text);
  currentEl.hidden = false;
}

function renderForecast(weather) {
  forecastEl.replaceChildren();
  const d = weather.daily;

  d.time.forEach(function (dateStr, i) {
    const info = describe(d.weather_code[i]);
    const date = new Date(dateStr + "T00:00:00");
    const dayName = date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

    const card = makeEl("article", "day");
    const temps = makeEl("p");
    temps.append(
      makeEl("span", "hi", Math.round(d.temperature_2m_max[i]) + "\u00B0"),
      document.createTextNode(" / "),
      makeEl("span", "lo", Math.round(d.temperature_2m_min[i]) + "\u00B0")
    );

    card.append(makeEl("p", "name", dayName), createIcon(info.icon), makeEl("p", "desc", info.label), temps);
    forecastEl.append(card);
  });
}

// ---------- Main flow ----------
async function search(name) {
  name = name.trim();

  // Validation: empty and too-short input
  if (!name) {
    setStatus("Type a city name to search.", "error");
    return;
  }
  if (name.length < 2) {
    setStatus("Enter at least 2 characters.", "error");
    return;
  }

  setStatus("Loading...", "loading");
  setLoading(true);

  try {
    const city = await findCity(name);
    const weather = await getWeather(city.lat, city.lon);
    renderCurrent(city, weather);
    renderForecast(weather);
    setStatus("Showing weather for " + city.name + ".");
    saveCity(city.name);
  } catch (err) {
    clearResults();
    // fetch() throws a TypeError when the network is down
    if (err instanceof TypeError) {
      setStatus("Network problem. Check your internet connection and try again.", "error");
    } else {
      setStatus(err.message, "error");
    }
  } finally {
    setLoading(false);
    cityInput.focus();
  }
}

// ---------- localStorage (wrapped: it can be blocked) ----------
function saveCity(name) {
  try { localStorage.setItem(STORAGE_KEY, name); } catch (e) { /* ignore */ }
}

function loadCity() {
  try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
}

// ---------- Events ----------
// Debounce stops rapid repeated submits from hammering the free API.
const debouncedSearch = debounce(search, 300);

form.addEventListener("submit", function (e) {
  e.preventDefault();
  debouncedSearch(cityInput.value);
});

// Restore the last searched city on page load
const last = loadCity();
if (last) {
  cityInput.value = last;
  search(last);
}