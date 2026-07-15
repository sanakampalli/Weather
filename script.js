/**
 * SkyFlow Dashboard Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- App State ---
  let state = {
    unit: 'C', // 'C' or 'F'
    theme: 'dark', // 'dark' or 'light'
    favorites: [], // Array of query strings
    recentSearches: [], // Array of last 10 queries
    currentWeatherData: null, // Normalized weather object
    activeLocationQuery: 'Hyderabad', // Last searched city or geolocation coords
    map: null,
    mapOverlay: null,
    apiSettings: {
      apiType: 'mock',
      weatherApiKey: '',
      openWeatherKey: ''
    }
  };

  // --- DOM Selectors ---
  const searchInput = document.getElementById('search-input');
  const searchBtn = document.getElementById('search-btn');
  const geoBtn = document.getElementById('geo-btn');
  const suggestionsList = document.getElementById('suggestions-list');
  const favoritesToggleBtn = document.getElementById('favorites-toggle-btn');
  const favCount = document.getElementById('fav-count');
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const settingsToggleBtn = document.getElementById('settings-toggle-btn');
  const unitToggle = document.getElementById('unit-toggle');
  
  const greetingMsg = document.getElementById('greeting-msg');
  const currentLocationText = document.getElementById('current-location-text');
  const lastUpdatedText = document.getElementById('last-updated-text');
  const refreshBtn = document.getElementById('refresh-btn');
  
  // Current Weather elements
  const cardCityName = document.getElementById('card-city-name');
  const cardCountryName = document.getElementById('card-country-name');
  const cardLocalTime = document.getElementById('card-local-time');
  const cardWeatherIcon = document.getElementById('card-weather-icon');
  const cardTempValue = document.getElementById('card-temp-value');
  const cardTempUnit = document.getElementById('card-temp-unit');
  const cardWeatherDesc = document.getElementById('card-weather-desc');
  const cardFeelsLike = document.getElementById('card-feels-like');
  const cardWindSpeed = document.getElementById('card-wind-speed');
  const cardHumidity = document.getElementById('card-humidity');
  const addToFavBtn = document.getElementById('add-to-fav-btn');
  const shareBtn = document.getElementById('share-btn');
  
  // Astronomy
  const astroSunrise = document.getElementById('astro-sunrise');
  const astroSunset = document.getElementById('astro-sunset');
  const astroDayLength = document.getElementById('astro-day-length');
  
  // Highlights
  const hlUvValue = document.getElementById('hl-uv-value');
  const hlUvStatus = document.getElementById('hl-uv-status');
  const hlUvProgress = document.getElementById('hl-uv-progress');
  
  const compassNeedle = document.getElementById('compass-needle');
  const hlWindSpeed = document.getElementById('hl-wind-speed');
  const hlWindDirection = document.getElementById('hl-wind-direction');
  const hlWindGust = document.getElementById('hl-wind-gust');
  
  const hlHumidityValue = document.getElementById('hl-humidity-value');
  const hlHumidityStatus = document.getElementById('hl-humidity-status');
  const hlHumidityProgress = document.getElementById('hl-humidity-progress');
  
  const hlVisValue = document.getElementById('hl-vis-value');
  const hlVisStatus = document.getElementById('hl-vis-status');
  const hlVisProgress = document.getElementById('hl-vis-progress');
  
  const hlPressValue = document.getElementById('hl-press-value');
  const hlPressStatus = document.getElementById('hl-press-status');
  const hlPressProgress = document.getElementById('hl-press-progress');
  
  const hlAqiValue = document.getElementById('hl-aqi-value');
  const hlAqiStatus = document.getElementById('hl-aqi-status');
  const hlAqiProgress = document.getElementById('hl-aqi-progress');
  
  const hlDewValue = document.getElementById('hl-dew-value');
  
  const hlCloudValue = document.getElementById('hl-cloud-value');
  const hlCloudStatus = document.getElementById('hl-cloud-status');
  const hlCloudProgress = document.getElementById('hl-cloud-progress');
  
  const hlRainProb = document.getElementById('hl-rain-prob');
  const hlRainVol = document.getElementById('hl-rain-vol');
  const hlSnowVol = document.getElementById('hl-snow-vol');
  
  // Forecast lists
  const hourlyScrollContainer = document.getElementById('hourly-scroll-container');
  const forecast7DayList = document.getElementById('forecast-7day-list');
  const recentSearchesList = document.getElementById('recent-searches-list');
  const noRecentMsg = document.getElementById('no-recent-msg');
  
  // Map Layer selector
  const mapLayerSelector = document.getElementById('map-layer-selector');
  const activeMapLayer = 'temp';
  
  // Overlays
  const loadingOverlay = document.getElementById('loading-overlay');
  const toastContainer = document.getElementById('toast-container');
  
  // Alerts
  const alertsContainer = document.getElementById('alerts-container');
  const alertTitle = document.getElementById('alert-title');
  const alertDesc = document.getElementById('alert-desc');
  const closeAlertBtn = document.getElementById('close-alert-btn');

  // Modals & Sidebars
  const settingsModal = document.getElementById('settings-modal');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const apiTypeSelect = document.getElementById('api-type-select');
  const weatherApiKeyInput = document.getElementById('weatherapi-key-input');
  const openWeatherKeyInput = document.getElementById('openweather-key-input');
  const saveSettingsBtn = document.getElementById('save-settings-btn');
  const weatherApiKeyGroup = document.getElementById('weatherapi-key-group');
  const openWeatherKeyGroup = document.getElementById('openweathermap-key-group');

  const favoritesSidebar = document.getElementById('favorites-sidebar');
  const closeFavoritesBtn = document.getElementById('close-favorites-btn');
  const favoritesList = document.getElementById('favorites-list');
  const noFavoritesMsg = document.getElementById('no-favorites-msg');

  // --- Initial Setup ---
  initApp();

  function initApp() {
    // 1. Load LocalStorage Settings
    const serviceSettings = window.weatherService.settings;
    state.unit = localStorage.getItem('weather_unit') || 'C';
    state.theme = localStorage.getItem('weather_theme') || 'dark';
    state.apiSettings = {
      apiType: serviceSettings.apiType,
      weatherApiKey: serviceSettings.weatherApiKey,
      openWeatherKey: serviceSettings.openWeatherKey
    };

    // Load Favorites & History
    try {
      state.favorites = JSON.parse(localStorage.getItem('weather_favorites')) || [];
      state.recentSearches = JSON.parse(localStorage.getItem('weather_history')) || ['Hyderabad', 'Tokyo', 'London', 'New York'];
    } catch (e) {
      state.favorites = [];
      state.recentSearches = ['Hyderabad', 'Tokyo', 'London', 'New York'];
    }

    // Apply UI Unit Classes
    document.querySelectorAll('.unit-btn').forEach(btn => {
      if (btn.dataset.unit === state.unit) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Apply Theme UI class
    applyTheme(state.theme);

    // Populate Sidebars
    updateFavoritesUI();
    updateRecentSearchesUI();

    // Map init
    initMap();

    // Settings inputs setup
    apiTypeSelect.value = state.apiSettings.apiType;
    weatherApiKeyInput.value = state.apiSettings.weatherApiKey;
    openWeatherKeyInput.value = state.apiSettings.openWeatherKey;
    toggleApiKeyVisibility(state.apiSettings.apiType);

    // Initial weather query
    const lastQuery = localStorage.getItem('weather_last_city') || 'Hyderabad';
    state.activeLocationQuery = lastQuery;
    getWeatherData(lastQuery);

    // 10 minute auto-refresh scheduler
    setInterval(() => {
      showToast('Auto-refreshing weather data...', 'info');
      getWeatherData(state.activeLocationQuery, true);
    }, 10 * 60 * 1000);
  }

  // --- Event Listeners ---
  
  // Search actions
  searchBtn.addEventListener('click', performSearch);
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') performSearch();
  });

  // Autocomplete debouncing
  let debounceTimeout;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimeout);
    const val = searchInput.value.trim();
    if (val.length < 2) {
      suggestionsList.classList.add('hidden');
      return;
    }
    debounceTimeout = setTimeout(async () => {
      const list = await window.weatherService.fetchSuggestions(val);
      renderSuggestions(list);
    }, 300);
  });

  // Hide suggestions when clicking outside
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrapper')) {
      suggestionsList.classList.add('hidden');
    }
  });

  // Geolocation trigger
  geoBtn.addEventListener('click', fetchUserGeolocation);

  // Unit switch
  unitToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('.unit-btn');
    if (!btn || btn.classList.contains('active')) return;
    
    document.querySelectorAll('.unit-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    state.unit = btn.dataset.unit;
    localStorage.setItem('weather_unit', state.unit);
    
    showToast(`Unit changed to °${state.unit}`, 'info');
    if (state.currentWeatherData) {
      renderWeather(state.currentWeatherData);
    }
  });

  // Theme switch
  themeToggleBtn.addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    showToast(`Theme changed to ${nextTheme} mode`, 'info');
  });

  // Settings Modal toggles
  settingsToggleBtn.addEventListener('click', () => {
    settingsModal.classList.remove('hidden');
  });
  closeSettingsBtn.addEventListener('click', () => {
    settingsModal.classList.add('hidden');
  });
  apiTypeSelect.addEventListener('change', (e) => {
    toggleApiKeyVisibility(e.target.value);
  });
  saveSettingsBtn.addEventListener('click', saveApiSettings);

  // Favorites Panel Toggle
  favoritesToggleBtn.addEventListener('click', () => {
    favoritesSidebar.classList.remove('hidden');
  });
  closeFavoritesBtn.addEventListener('click', () => {
    favoritesSidebar.classList.add('hidden');
  });

  // Bookmark active city
  addToFavBtn.addEventListener('click', toggleActiveFavorite);

  // Share Weather text
  shareBtn.addEventListener('click', copyWeatherSummary);

  // Close alerts banner
  closeAlertBtn.addEventListener('click', () => {
    alertsContainer.classList.add('hidden');
  });

  // Manual refresh button
  refreshBtn.addEventListener('click', () => {
    getWeatherData(state.activeLocationQuery);
    showToast('Refreshing weather...', 'info');
  });

  // Map layer toggle
  mapLayerSelector.addEventListener('click', (e) => {
    const btn = e.target.closest('.map-control-btn');
    if (!btn || btn.classList.contains('active')) return;

    document.querySelectorAll('.map-control-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    updateMapLayer(btn.dataset.layer);
  });

  // --- API & Search Handlers ---

  async function getWeatherData(query, isSilent = false) {
    if (!isSilent) loadingOverlay.classList.remove('hidden');
    
    try {
      const data = await window.weatherService.fetchWeather(query);
      state.currentWeatherData = data;
      state.activeLocationQuery = query;
      
      // Save last searched city if successful
      if (!query.includes(',')) {
        localStorage.setItem('weather_last_city', query);
        addToRecentHistory(query);
      } else {
        localStorage.setItem('weather_last_city', `${data.location.name}, ${data.location.country}`);
      }

      renderWeather(data);
      updateFavButtonState();
      
      if (!isSilent) {
        showToast('Weather updated successfully!', 'success');
      }
    } catch (error) {
      console.error(error);
      showToast(error.message || 'Failed to fetch weather data.', 'error');
    } finally {
      if (!isSilent) loadingOverlay.classList.add('hidden');
    }
  }

  function performSearch() {
    const query = searchInput.value.trim();
    if (query) {
      getWeatherData(query);
      searchInput.value = '';
      suggestionsList.classList.add('hidden');
    } else {
      showToast('Please type a city name to search.', 'info');
    }
  }

  function fetchUserGeolocation() {
    if (!navigator.geolocation) {
      showToast('Geolocation is not supported by this browser.', 'error');
      return;
    }

    loadingOverlay.classList.remove('hidden');
    showToast('Detecting location...', 'info');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const query = `${position.coords.latitude},${position.coords.longitude}`;
        getWeatherData(query);
      },
      (error) => {
        loadingOverlay.classList.add('hidden');
        let errMsg = 'Location permission denied.';
        if (error.code === error.POSITION_UNAVAILABLE) errMsg = 'Location position unavailable.';
        if (error.code === error.TIMEOUT) errMsg = 'Location detection timeout.';
        showToast(errMsg, 'error');
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }

  // --- Rendering UI Helpers ---

  function renderSuggestions(list) {
    suggestionsList.innerHTML = '';
    if (list.length === 0) {
      suggestionsList.classList.add('hidden');
      return;
    }
    
    list.forEach(item => {
      const li = document.createElement('li');
      li.innerHTML = `
        <span>${item.name}, ${item.region}</span>
        <span class="country-tag">${item.country}</span>
      `;
      li.addEventListener('click', () => {
        getWeatherData(item.query);
        searchInput.value = '';
        suggestionsList.classList.add('hidden');
      });
      suggestionsList.appendChild(li);
    });
    
    suggestionsList.classList.remove('hidden');
  }

  function renderWeather(data) {
    const cur = data.current;
    const loc = data.location;
    
    // Header location
    currentLocationText.textContent = `${loc.name}, ${loc.country}`;
    
    // Dynamic local time & greeting
    let localTimeObj = new Date();
    try {
      // Normalizing localTime string if format is odd
      localTimeObj = new Date(loc.localTime.replace(/-/g, '/'));
    } catch(e) {}
    
    const formattedTime = localTimeObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const formattedDate = localTimeObj.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
    
    // Dynamic greeting based on local hour
    const localHour = localTimeObj.getHours();
    let greeting = 'Good Morning ☀️';
    if (localHour >= 12 && localHour < 17) {
      greeting = 'Good Afternoon 🌤';
    } else if (localHour >= 17 && localHour < 21) {
      greeting = 'Good Evening 🌇';
    } else if (localHour >= 21 || localHour < 5) {
      greeting = 'Good Night 🌙';
    }
    greetingMsg.textContent = greeting;

    // Last updated tracker
    const rightNow = new Date();
    lastUpdatedText.textContent = `Last updated: ${rightNow.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    // Core Current Weather Card
    cardCityName.textContent = loc.name;
    cardCountryName.textContent = loc.country;
    cardLocalTime.textContent = `${formattedDate} | Local: ${formattedTime}`;
    cardWeatherIcon.src = cur.icon.startsWith('http') ? cur.icon : `https:${cur.icon}`;
    cardWeatherDesc.textContent = cur.condition;
    
    const tempVal = state.unit === 'C' ? cur.tempC : cur.tempF;
    const feelsLikeVal = state.unit === 'C' ? cur.feelsLikeC : cur.feelsLikeF;
    
    cardTempValue.textContent = Math.round(tempVal);
    cardTempUnit.textContent = `°${state.unit}`;
    cardFeelsLike.textContent = `${Math.round(feelsLikeVal)}°${state.unit}`;
    
    cardWindSpeed.textContent = `${cur.windKph} km/h`;
    cardHumidity.textContent = `${cur.humidity}%`;

    // Astronomy card
    astroSunrise.textContent = cur.sunrise;
    astroSunset.textContent = cur.sunset;
    astroDayLength.textContent = cur.dayLength;
    updateSunPathPosition(cur.sunrise, cur.sunset, formattedTime);

    // Highlights Card Updates
    // 1. UV Index
    hlUvValue.textContent = cur.uvIndex;
    let uvStat = 'Low';
    if (cur.uvIndex >= 3 && cur.uvIndex <= 5) uvStat = 'Moderate';
    else if (cur.uvIndex >= 6 && cur.uvIndex <= 7) uvStat = 'High';
    else if (cur.uvIndex >= 8 && cur.uvIndex <= 10) uvStat = 'Very High';
    else if (cur.uvIndex >= 11) uvStat = 'Extreme';
    hlUvStatus.textContent = uvStat;
    hlUvProgress.style.width = `${Math.min(100, (cur.uvIndex / 11) * 100)}%`;

    // 2. Wind Compass spinning
    compassNeedle.style.transform = `rotate(${cur.windDegree}deg)`;
    hlWindSpeed.textContent = `${cur.windKph} km/h`;
    hlWindDirection.textContent = `${cur.windDir} (${cur.windDegree}°)`;
    hlWindGust.textContent = `${cur.gustKph} km/h`;

    // 3. Humidity
    hlHumidityValue.textContent = `${cur.humidity}%`;
    let humStat = 'Comfortable';
    if (cur.humidity < 30) humStat = 'Dry air';
    else if (cur.humidity > 70) humStat = 'Humid/Sticky';
    hlHumidityStatus.textContent = humStat;
    hlHumidityProgress.style.width = `${cur.humidity}%`;

    // 4. Visibility
    hlVisValue.textContent = `${cur.visibilityKm} km`;
    let visStat = 'Clear view';
    if (cur.visibilityKm < 1) visStat = 'Thick fog';
    else if (cur.visibilityKm < 4) visStat = 'Haze/Mist';
    hlVisStatus.textContent = visStat;
    hlVisProgress.style.width = `${Math.min(100, (cur.visibilityKm / 10) * 100)}%`;

    // 5. Air Pressure
    hlPressValue.textContent = `${cur.pressureMb} hPa`;
    let pressStat = 'Normal';
    if (cur.pressureMb < 1009) pressStat = 'Low Pressure';
    else if (cur.pressureMb > 1020) pressStat = 'High Pressure';
    hlPressStatus.textContent = pressStat;
    const mappedPressWidth = Math.max(0, Math.min(100, ((cur.pressureMb - 950) / (1050 - 950)) * 100));
    hlPressProgress.style.width = `${mappedPressWidth}%`;

    // 6. Air Quality Index (AQI)
    hlAqiValue.textContent = cur.aqi;
    hlAqiStatus.textContent = cur.aqiText;
    const mappedAqiWidth = Math.min(100, (cur.aqi / 300) * 100);
    hlAqiProgress.style.width = `${mappedAqiWidth}%`;

    // 7. Dew point
    const dewVal = state.unit === 'C' ? cur.dewPointC : cur.dewPointF;
    hlDewValue.textContent = `${dewVal}°${state.unit}`;

    // 8. Cloud Coverage
    hlCloudValue.textContent = `${cur.cloudCoverage}%`;
    let cloudStat = 'Clear Sky';
    if (cur.cloudCoverage > 20 && cur.cloudCoverage <= 50) cloudStat = 'Partly Cloudy';
    else if (cur.cloudCoverage > 50 && cur.cloudCoverage <= 85) cloudStat = 'Cloudy';
    else if (cur.cloudCoverage > 85) cloudStat = 'Overcast';
    hlCloudStatus.textContent = cloudStat;
    hlCloudProgress.style.width = `${cur.cloudCoverage}%`;

    // 9. Rain Details
    hlRainProb.textContent = `${cur.rainProbability}%`;
    hlRainVol.textContent = `${cur.rainVolumeMm} mm`;
    hlSnowVol.textContent = `${cur.snowVolumeCm} cm`;

    // Render 24 Hours Hourly list
    renderHourlyForecast(data.hourly);

    // Render 7-day forecast list
    render7DayForecast(data.forecast);

    // Update Severe Alerts Banner
    if (data.alerts && data.alerts.length > 0) {
      const mainAlert = data.alerts[0];
      alertTitle.textContent = `${mainAlert.headline} (${mainAlert.severity})`;
      alertDesc.textContent = mainAlert.desc;
      alertsContainer.classList.remove('hidden');
    } else {
      alertsContainer.classList.add('hidden');
    }

    // Update Weather Map coords & drawing
    syncMapToLocation(loc.lat, loc.lon, cur.condition);

    // Dynamic animation background classes
    setDynamicBackground(cur.condition, localHour);
  }

  function renderHourlyForecast(hourly) {
    hourlyScrollContainer.innerHTML = '';
    hourly.forEach(hour => {
      const card = document.createElement('div');
      card.className = 'hourly-card';
      
      const iconSrc = hour.icon.startsWith('http') ? hour.icon : `https:${hour.icon}`;
      const showTemp = state.unit === 'C' ? hour.tempC : hour.tempF;

      card.innerHTML = `
        <span class="time">${hour.time}</span>
        <img src="${iconSrc}" alt="${hour.condition}">
        <span class="temp">${showTemp}°</span>
        <span class="rain-chance"><i class="fa-solid fa-droplet"></i> ${hour.chanceOfRain}%</span>
        <span class="wind">${hour.windKph} km/h</span>
      `;
      hourlyScrollContainer.appendChild(card);
    });
  }

  function render7DayForecast(forecast) {
    forecast7DayList.innerHTML = '';
    forecast.forEach(day => {
      const item = document.createElement('div');
      item.className = 'forecast-item';
      
      const iconSrc = day.icon.startsWith('http') ? day.icon : `https:${day.icon}`;
      const showMax = state.unit === 'C' ? day.maxTempC : day.maxTempF;
      const showMin = state.unit === 'C' ? day.minTempC : day.minTempF;

      item.innerHTML = `
        <span class="day-name">${day.dayName}</span>
        <img src="${iconSrc}" alt="${day.condition}">
        <span class="description">${day.condition}</span>
        <span class="temp-range">
          <span class="max-t">${showMax}°</span>
          <span class="min-t">${showMin}°</span>
        </span>
      `;
      forecast7DayList.appendChild(item);
    });
  }

  // --- Dynamic Sun Path Positioning ---
  function updateSunPathPosition(sunrise, sunset, localTime) {
    // Basic graphic projection along the arc
    // We approximate the height of the sun dot based on percentage of day passed.
    try {
      const parseTime = (str) => {
        const parts = str.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (!parts) return 0;
        let hrs = parseInt(parts[1]);
        let mins = parseInt(parts[2]);
        const amp = parts[3].toUpperCase();
        if (amp === 'PM' && hrs < 12) hrs += 12;
        if (amp === 'AM' && hrs === 12) hrs = 0;
        return hrs * 60 + mins;
      };
      
      const riseMin = parseTime(sunrise);
      const setMin = parseTime(sunset);
      const curMin = parseTime(localTime);
      
      const sunDot = document.querySelector('.sun-dot');
      if (!sunDot) return;

      if (curMin < riseMin || curMin > setMin) {
        // Sun has set
        sunDot.style.left = '0%';
        sunDot.style.top = '100%';
        sunDot.classList.add('hidden');
      } else {
        sunDot.classList.remove('hidden');
        const dayLength = setMin - riseMin;
        const passed = curMin - riseMin;
        const pct = passed / dayLength; // 0 to 1
        
        // Map to x (10% to 90%) and y (along sine curve)
        const leftPct = 10 + pct * 80;
        const topPct = 100 - (Math.sin(pct * Math.PI) * 70); // Max height 70%
        
        sunDot.style.left = `${leftPct}%`;
        sunDot.style.top = `${topPct}%`;
      }
    } catch (e) {
      console.warn('Sun path animation calculate failure', e);
    }
  }

  // --- Theme Application ---
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('weather_theme', theme);

    const icon = themeToggleBtn.querySelector('i');
    if (theme === 'dark') {
      icon.className = 'fa-solid fa-moon theme-icon';
    } else {
      icon.className = 'fa-solid fa-sun theme-icon';
    }
  }

  // --- Dynamic Particle Backgrounds ---
  function setDynamicBackground(condition, hour) {
    const bgContainer = document.getElementById('weather-background');
    const effectContainer = document.getElementById('weather-effects');
    
    // Clear effects
    effectContainer.innerHTML = '';
    bgContainer.className = ''; // wipe classes
    bgContainer.classList.remove('thunder-flash');

    const cond = condition.toLowerCase();
    
    // Day vs Night check
    const isNight = hour < 5 || hour > 18;

    if (isNight && (cond.includes('sunny') || cond.includes('clear'))) {
      bgContainer.classList.add('weather-bg-night');
      // Stars particle spawn
      spawnStars(effectContainer);
      return;
    }

    if (cond.includes('thunder') || cond.includes('storm')) {
      bgContainer.classList.add('weather-bg-thunderstorm');
      spawnRain(effectContainer, 120);
      triggerLightningFlashes(bgContainer);
    } else if (cond.includes('rain') || cond.includes('drizzle') || cond.includes('showers') || cond.includes('sleet')) {
      bgContainer.classList.add('weather-bg-rainy');
      spawnRain(effectContainer, 80);
    } else if (cond.includes('snow') || cond.includes('blizzard') || cond.includes('ice')) {
      bgContainer.classList.add('weather-bg-snow');
      spawnSnow(effectContainer, 50);
    } else if (cond.includes('cloud') || cond.includes('overcast')) {
      bgContainer.classList.add('weather-bg-cloudy');
      spawnFog(effectContainer, 5);
    } else if (cond.includes('mist') || cond.includes('fog') || cond.includes('haze')) {
      bgContainer.classList.add('weather-bg-mist');
      spawnFog(effectContainer, 8);
    } else {
      bgContainer.classList.add('weather-bg-sunny');
    }
  }

  function spawnRain(container, count) {
    for (let i = 0; i < count; i++) {
      const drop = document.createElement('div');
      drop.className = 'rain-drop';
      drop.style.left = `${Math.random() * 100}%`;
      drop.style.animationDelay = `${Math.random() * 1.5}s`;
      drop.style.animationDuration = `${0.6 + Math.random() * 0.4}s`;
      container.appendChild(drop);
    }
  }

  function spawnSnow(container, count) {
    for (let i = 0; i < count; i++) {
      const flake = document.createElement('div');
      flake.className = 'snowflake';
      const size = 3 + Math.random() * 5;
      flake.style.width = `${size}px`;
      flake.style.height = `${size}px`;
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.animationDelay = `${Math.random() * 5}s`;
      flake.style.animationDuration = `${3 + Math.random() * 4}s`;
      container.appendChild(flake);
    }
  }

  function spawnFog(container, count) {
    // We add slow floating cloud boxes
    for (let i = 0; i < count; i++) {
      const cloud = document.createElement('div');
      cloud.style.position = 'absolute';
      cloud.style.background = 'rgba(255, 255, 255, 0.08)';
      cloud.style.borderRadius = '50%';
      cloud.style.filter = 'blur(40px)';
      const size = 200 + Math.random() * 300;
      cloud.style.width = `${size}px`;
      cloud.style.height = `${size}px`;
      cloud.style.bottom = `${Math.random() * 30}%`;
      cloud.style.left = `${-200 + Math.random() * 120}%`;
      
      // Floating animation CSS injection
      cloud.style.animation = `float-cloud ${40 + Math.random() * 30}s infinite linear`;
      container.appendChild(cloud);
    }

    // Dynamic floating cloud css inject if missing
    if (!document.getElementById('cloud-anim-css')) {
      const style = document.createElement('style');
      style.id = 'cloud-anim-css';
      style.innerHTML = `
        @keyframes float-cloud {
          0% { transform: translateX(0); }
          100% { transform: translateX(110vw); }
        }
      `;
      document.head.appendChild(style);
    }
  }

  function spawnStars(container) {
    for (let i = 0; i < 40; i++) {
      const star = document.createElement('div');
      star.style.position = 'absolute';
      star.style.background = '#ffffff';
      star.style.borderRadius = '50%';
      const size = 1 + Math.random() * 2;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 60}%`;
      star.style.opacity = Math.random();
      star.style.animation = `twinkle ${2 + Math.random() * 3}s infinite alternate`;
      container.appendChild(star);
    }

    if (!document.getElementById('star-anim-css')) {
      const style = document.createElement('style');
      style.id = 'star-anim-css';
      style.innerHTML = `
        @keyframes twinkle {
          0% { opacity: 0.2; }
          100% { opacity: 1; }
        }
      `;
      document.head.appendChild(style);
    }
  }

  let lightningInterval;
  function triggerLightningFlashes(bgContainer) {
    if (lightningInterval) clearInterval(lightningInterval);
    
    lightningInterval = setInterval(() => {
      if (Math.random() > 0.6) {
        bgContainer.classList.add('thunder-flash');
        setTimeout(() => {
          bgContainer.classList.remove('thunder-flash');
        }, 800);
      }
    }, 4000);
  }

  // --- Favorite Cities Actions ---

  function toggleActiveFavorite() {
    if (!state.currentWeatherData) return;
    const name = state.currentWeatherData.location.name;
    const country = state.currentWeatherData.location.country;
    const query = `${name}, ${country}`;

    const idx = state.favorites.findIndex(f => f.toLowerCase() === query.toLowerCase());
    if (idx !== -1) {
      state.favorites.splice(idx, 1);
      showToast(`${name} removed from favorites`, 'info');
    } else {
      state.favorites.push(query);
      showToast(`${name} added to favorites!`, 'success');
    }

    localStorage.setItem('weather_favorites', JSON.stringify(state.favorites));
    updateFavoritesUI();
    updateFavButtonState();
  }

  function updateFavButtonState() {
    if (!state.currentWeatherData) return;
    const query = `${state.currentWeatherData.location.name}, ${state.currentWeatherData.location.country}`;
    const isFav = state.favorites.some(f => f.toLowerCase() === query.toLowerCase());

    const icon = addToFavBtn.querySelector('i');
    if (isFav) {
      icon.className = 'fa-solid fa-heart';
      addToFavBtn.classList.add('active');
    } else {
      icon.className = 'fa-regular fa-heart';
      addToFavBtn.classList.remove('active');
    }
  }

  function updateFavoritesUI() {
    favoritesList.innerHTML = '';
    favCount.textContent = state.favorites.length;

    if (state.favorites.length === 0) {
      noFavoritesMsg.classList.remove('hidden');
      return;
    }
    noFavoritesMsg.classList.add('hidden');

    state.favorites.forEach(query => {
      const li = document.createElement('li');
      li.className = 'fav-item';

      const parts = query.split(',');
      const city = parts[0];
      const rest = parts[1] || '';

      li.innerHTML = `
        <div class="fav-item-info">
          <h4>${city}</h4>
          <p>${rest}</p>
        </div>
        <button class="remove-fav-btn" title="Remove"><i class="fa-solid fa-trash"></i></button>
      `;

      // Clicks
      li.querySelector('.fav-item-info').addEventListener('click', () => {
        getWeatherData(query);
        favoritesSidebar.classList.add('hidden');
      });

      li.querySelector('.remove-fav-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        state.favorites = state.favorites.filter(f => f !== query);
        localStorage.setItem('weather_favorites', JSON.stringify(state.favorites));
        updateFavoritesUI();
        updateFavButtonState();
        showToast(`${city} removed from favorites`, 'info');
      });

      favoritesList.appendChild(li);
    });
  }

  // --- Recent Searches Actions ---

  function addToRecentHistory(query) {
    // Remove if already exists
    state.recentSearches = state.recentSearches.filter(q => q.toLowerCase() !== query.toLowerCase());
    // Insert at front
    state.recentSearches.unshift(query);
    // Keep max 10
    if (state.recentSearches.length > 10) state.recentSearches.pop();

    localStorage.setItem('weather_history', JSON.stringify(state.recentSearches));
    updateRecentSearchesUI();
  }

  function updateRecentSearchesUI() {
    recentSearchesList.innerHTML = '';
    
    // Clear recent searches event
    const clearRecentBtn = document.getElementById('clear-recent-btn');
    clearRecentBtn.onclick = () => {
      state.recentSearches = [];
      localStorage.setItem('weather_history', JSON.stringify([]));
      updateRecentSearchesUI();
      showToast('Search history cleared', 'info');
    };

    if (state.recentSearches.length === 0) {
      noRecentMsg.classList.remove('hidden');
      clearRecentBtn.classList.add('hidden');
      return;
    }
    noRecentMsg.classList.add('hidden');
    clearRecentBtn.classList.remove('hidden');

    state.recentSearches.forEach(query => {
      const btn = document.createElement('button');
      btn.className = 'recent-city-btn';
      btn.textContent = query.split(',')[0];
      btn.title = `Search ${query}`;
      
      btn.addEventListener('click', () => {
        getWeatherData(query);
      });
      
      recentSearchesList.appendChild(btn);
    });
  }

  // --- Settings Modal Actions ---

  function toggleApiKeyVisibility(apiType) {
    if (apiType === 'weatherapi') {
      weatherApiKeyGroup.classList.remove('hidden');
      openWeatherKeyGroup.classList.add('hidden');
    } else if (apiType === 'openweathermap') {
      weatherApiKeyGroup.classList.add('hidden');
      openWeatherKeyGroup.classList.remove('hidden');
    } else {
      weatherApiKeyGroup.classList.add('hidden');
      openWeatherKeyGroup.classList.add('hidden');
    }
  }

  function saveApiSettings() {
    const type = apiTypeSelect.value;
    const wKey = weatherApiKeyInput.value.trim();
    const owKey = openWeatherKeyInput.value.trim();

    if (type === 'weatherapi' && !wKey) {
      showToast('Please enter a key for WeatherAPI.com', 'error');
      return;
    }
    if (type === 'openweathermap' && !owKey) {
      showToast('Please enter a key for OpenWeatherMap', 'error');
      return;
    }

    const newSettings = {
      apiType: type,
      weatherApiKey: wKey,
      openWeatherKey: owKey
    };

    state.apiSettings = newSettings;
    window.weatherService.saveSettings(newSettings);

    showToast('Settings saved successfully!', 'success');
    settingsModal.classList.add('hidden');

    // Reload active weather with new API details
    getWeatherData(state.activeLocationQuery);
  }

  // --- Sharing Summary Action ---
  function copyWeatherSummary() {
    if (!state.currentWeatherData) return;
    const data = state.currentWeatherData;
    const cur = data.current;
    
    const tempVal = state.unit === 'C' ? cur.tempC : cur.tempF;
    const unitSymbol = `°${state.unit}`;

    // Emoji mapping based on condition
    const cond = cur.condition.toLowerCase();
    let emoji = '☀️';
    if (cond.includes('rain') || cond.includes('drizzle')) emoji = '🌧️';
    else if (cond.includes('storm') || cond.includes('thunder')) emoji = '⛈️';
    else if (cond.includes('snow')) emoji = '❄️';
    else if (cond.includes('cloud') || cond.includes('overcast')) emoji = '☁️';
    else if (cond.includes('mist') || cond.includes('fog')) emoji = '🌫️';

    const textSummary = `📍 ${data.location.name}, ${data.location.country}\n${emoji} ${cur.condition}\n🌡️ Temperature: ${tempVal}${unitSymbol} (Feels like: ${state.unit === 'C' ? cur.feelsLikeC : cur.feelsLikeF}${unitSymbol})\n💧 Humidity: ${cur.humidity}%\n🌬️ Wind: ${cur.windKph} km/h (${cur.windDir})\nShared via SkyFlow Dashboard 🌊`;

    navigator.clipboard.writeText(textSummary).then(() => {
      showToast('Weather summary copied to clipboard!', 'success');
    }).catch(err => {
      showToast('Failed to copy summary to clipboard.', 'error');
    });
  }

  // --- Map Integration (Leaflet.js) ---

  function initMap() {
    try {
      if (typeof L === 'undefined') {
        console.warn('Leaflet map library is not loaded. Map features are disabled.');
        const container = document.getElementById('weather-map-container');
        if (container) {
          container.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-secondary); height: 100%; display: flex; align-items: center; justify-content: center;">Map is unavailable offline.</div>';
        }
        return;
      }
      // Check if map container exists
      const container = document.getElementById('weather-map-container');
      if (!container) return;

      // Default center at Hyderabad
      state.map = L.map('weather-map-container', {
        center: [17.385, 78.4867],
        zoom: 10,
        zoomControl: true,
        attributionControl: false
      });

      // Dark Map tile layers or standard depending on theme
      const mapTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 20
      });
      mapTiles.addTo(state.map);
    } catch (e) {
      console.error('Error initializing map:', e);
    }
  }

  function syncMapToLocation(lat, lon, weatherCondition) {
    if (!state.map) return;
    
    // Pan map to new center
    state.map.setView([lat, lon], 10);

    // Wipe prior markers/graphics
    state.map.eachLayer(layer => {
      if (layer instanceof L.Marker || layer instanceof L.Circle || layer instanceof L.TileLayer && layer._url.includes('owm')) {
        state.map.removeLayer(layer);
      }
    });

    // Add marker at exact coordinates
    const marker = L.marker([lat, lon]).addTo(state.map);
    marker.bindPopup(`<b>${state.currentWeatherData.location.name}</b><br>${state.currentWeatherData.current.condition}`).openPopup();

    // Trigger overlay sync
    const activeLayerBtn = mapLayerSelector.querySelector('.map-control-btn.active');
    const layerType = activeLayerBtn ? activeLayerBtn.dataset.layer : 'temp';
    drawMapOverlays(lat, lon, layerType, weatherCondition);
  }

  function updateMapLayer(layerType) {
    if (!state.currentWeatherData || !state.map) return;
    const loc = state.currentWeatherData.location;
    const cond = state.currentWeatherData.current.condition;
    
    // Wipe prior graphics
    state.map.eachLayer(layer => {
      if (layer instanceof L.Circle || layer instanceof L.TileLayer && layer._url.includes('openweathermap')) {
        state.map.removeLayer(layer);
      }
    });

    drawMapOverlays(loc.lat, loc.lon, layerType, cond);
  }

  function drawMapOverlays(lat, lon, layerType, condition) {
    const apiType = state.apiSettings.apiType;
    const owKey = state.apiSettings.openWeatherKey;

    // If OpenWeatherMap Key is loaded and active, request real map overlay tiles!
    if (apiType === 'openweathermap' && owKey) {
      // Map layers mapping: 'temp' -> 'temp_new', 'rain' -> 'precipitation_new', 'wind' -> 'wind_new', 'clouds' -> 'clouds_new'
      const owmLayerKeys = {
        temp: 'temp_new',
        rain: 'precipitation_new',
        wind: 'wind_new',
        clouds: 'clouds_new'
      };
      
      const owmLayerName = owmLayerKeys[layerType] || 'temp_new';
      const overlayUrl = `https://tile.openweathermap.org/map/${owmLayerName}/{z}/{x}/{y}.png?appid=${owKey}`;
      
      const tileOverlay = L.tileLayer(overlayUrl, {
        maxZoom: 18,
        opacity: 0.65
      });
      tileOverlay.addTo(state.map);
      return;
    }

    // Fallback Mock Heatmaps - creates a beautiful glowing interactive visualization!
    const heatColors = {
      temp: { color: '#f57c00', fill: '#ffb74d', text: 'Heat Dome Layer' },
      rain: { color: '#0288d1', fill: '#29b6f6', text: 'Precipitation/Radar Radar' },
      wind: { color: '#388e3c', fill: '#81c784', text: 'Wind Vectors Grid' },
      clouds: { color: '#78909c', fill: '#b0bec5', text: 'Cloud Coverage Cloud cover' }
    };

    const opt = heatColors[layerType] || heatColors.temp;
    
    // Draw concentric circles simulating a weather radar scan
    const circle1 = L.circle([lat, lon], {
      color: opt.color,
      fillColor: opt.fill,
      fillOpacity: 0.15,
      radius: 12000,
      weight: 2,
      dashArray: '5, 5'
    }).addTo(state.map);

    const circle2 = L.circle([lat, lon], {
      color: opt.color,
      fillColor: opt.fill,
      fillOpacity: 0.08,
      radius: 25000,
      weight: 1,
      dashArray: '10, 10'
    }).addTo(state.map);

    circle1.bindTooltip(`${opt.text} Scan: Active`, { permanent: false, direction: 'top' });
  }

  // --- Toast Notification Utilities ---
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconClass = 'fa-solid fa-circle-check';
    if (type === 'error') iconClass = 'fa-solid fa-circle-xmark';
    else if (type === 'info') iconClass = 'fa-solid fa-circle-info';

    toast.innerHTML = `
      <i class="${iconClass}"></i>
      <span>${message}</span>
    `;

    toastContainer.appendChild(toast);

    // Auto-remove from DOM after 3.2s
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }
});
