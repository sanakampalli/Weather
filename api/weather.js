/**
 * Weather Service API Client
 * Supports WeatherAPI.com, OpenWeatherMap (optional), and a robust Mock Mode
 */

class WeatherService {
  constructor() {
    this.storageKey = 'weather_dashboard_settings';
    this.defaultSettings = {
      apiType: 'mock', // 'mock', 'weatherapi', 'openweathermap'
      weatherApiKey: '',
      openWeatherKey: '',
      unit: 'C', // 'C' or 'F'
    };
    this.settings = this.loadSettings();
  }

  loadSettings() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        return { ...this.defaultSettings, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Error loading settings from localStorage', e);
    }
    return { ...this.defaultSettings };
  }

  saveSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.settings));
    } catch (e) {
      console.error('Error saving settings to localStorage', e);
    }
  }

  /**
   * Main fetch method. Returns normalized weather data for a query.
   * Query can be "lat,lon" (for Geolocation) or "City Name", "Zip Code", etc.
   */
  async fetchWeather(query) {
    const apiType = this.settings.apiType;
    const apiKey = this.settings.weatherApiKey;

    if (apiType === 'weatherapi' && apiKey) {
      try {
        return await this.fetchFromWeatherApi(query, apiKey);
      } catch (error) {
        console.error('Failed to fetch from WeatherAPI.com, falling back to mock mode', error);
        throw new Error(`API Error: ${error.message || 'Check your WeatherAPI key and connection.'}`);
      }
    } else if (apiType === 'openweathermap' && this.settings.openWeatherKey) {
      try {
        return await this.fetchFromOpenWeather(query, this.settings.openWeatherKey);
      } catch (error) {
        console.error('Failed to fetch from OpenWeatherMap, falling back to mock mode', error);
        throw new Error(`API Error: ${error.message || 'Check your OpenWeatherMap key and connection.'}`);
      }
    } else {
      // Return simulated mock data
      return await this.fetchMockWeather(query);
    }
  }

  /**
   * Autocomplete search suggestions.
   */
  async fetchSuggestions(query) {
    if (!query || query.length < 2) return [];

    const apiType = this.settings.apiType;
    const apiKey = this.settings.weatherApiKey;

    if (apiType === 'weatherapi' && apiKey) {
      try {
        const res = await fetch(`https://api.weatherapi.com/v1/search.json?key=${apiKey}&q=${encodeURIComponent(query)}`);
        if (!res.ok) throw new Error('Suggestions fetch failed');
        const data = await res.json();
        return data.map(item => ({
          name: item.name,
          region: item.region,
          country: item.country,
          query: item.name
        }));
      } catch (e) {
        console.warn('WeatherAPI autocomplete failed, using fallback autocomplete');
      }
    }

    // Mock/Fallback autocomplete search
    const mockCities = [
      { name: 'Hyderabad', region: 'Telangana', country: 'India' },
      { name: 'Mumbai', region: 'Maharashtra', country: 'India' },
      { name: 'New Delhi', region: 'Delhi', country: 'India' },
      { name: 'Bangalore', region: 'Karnataka', country: 'India' },
      { name: 'Chennai', region: 'Tamil Nadu', country: 'India' },
      { name: 'New York', region: 'New York', country: 'United States' },
      { name: 'London', region: 'Greater London', country: 'United Kingdom' },
      { name: 'Tokyo', region: 'Tokyo', country: 'Japan' },
      { name: 'Paris', region: 'Île-de-France', country: 'France' },
      { name: 'Sydney', region: 'New South Wales', country: 'Australia' },
      { name: 'Cairo', region: 'Cairo', country: 'Egypt' },
      { name: 'Reykjavik', region: 'Capital Region', country: 'Iceland' },
      { name: 'Moscow', region: 'Moscow', country: 'Russia' },
      { name: 'Cape Town', region: 'Western Cape', country: 'South Africa' },
      { name: 'Singapore', region: 'Central Region', country: 'Singapore' },
      { name: 'Dubai', region: 'Dubai', country: 'United Arab Emirates' }
    ];

    const q = query.toLowerCase();
    return mockCities
      .filter(c => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q))
      .map(item => ({
        name: item.name,
        region: item.region,
        country: item.country,
        query: `${item.name}, ${item.country}`
      }));
  }

  /**
   * Fetch logic for WeatherAPI.com
   */
  async fetchFromWeatherApi(query, apiKey) {
    const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(query)}&days=7&aqi=yes&alerts=yes`;
    const res = await fetch(url);
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const errMsg = errData?.error?.message || `HTTP ${res.status}`;
      throw new Error(errMsg);
    }
    const data = await res.json();
    return this.normalizeWeatherApiData(data);
  }

  /**
   * Normalize WeatherAPI.com payload to standard format
   */
  normalizeWeatherApiData(data) {
    const loc = data.location;
    const cur = data.current;
    const days = data.forecast?.forecastday || [];

    // Parse AQI
    let aqiVal = 0;
    let aqiText = 'Unknown';
    if (cur.air_quality) {
      const epaIndex = cur.air_quality['us-epa-index'] || 1;
      const mapping = {
        1: { val: 35, text: 'Good' },
        2: { val: 65, text: 'Moderate' },
        3: { val: 110, text: 'Unhealthy for Sensitive Groups' },
        4: { val: 155, text: 'Unhealthy' },
        5: { val: 250, text: 'Very Unhealthy' },
        6: { val: 350, text: 'Hazardous' }
      };
      aqiVal = mapping[epaIndex]?.val || 35;
      aqiText = mapping[epaIndex]?.text || 'Good';
    }

    // Normalized Structure
    const normalized = {
      location: {
        name: loc.name,
        region: loc.region,
        country: loc.country,
        lat: loc.lat,
        lon: loc.lon,
        localTime: loc.localtime
      },
      current: {
        tempC: cur.temp_c,
        tempF: cur.temp_f,
        feelsLikeC: cur.feelslike_c,
        feelsLikeF: cur.feelslike_f,
        condition: cur.condition.text,
        conditionCode: cur.condition.code,
        icon: cur.condition.icon,
        humidity: cur.humidity,
        windKph: cur.wind_kph,
        windDir: cur.wind_dir,
        windDegree: cur.wind_degree,
        gustKph: cur.gust_kph,
        pressureMb: cur.pressure_mb,
        visibilityKm: cur.vis_km,
        uvIndex: cur.uv,
        sunrise: days[0]?.astro?.sunrise || '06:00 AM',
        sunset: days[0]?.astro?.sunset || '06:30 PM',
        dayLength: this.calculateDayLength(days[0]?.astro?.sunrise, days[0]?.astro?.sunset),
        dewPointC: cur.dewpoint_c ?? Math.round(cur.temp_c - (100 - cur.humidity)/5),
        dewPointF: cur.dewpoint_f ?? Math.round(cur.temp_f - (100 - cur.humidity)/5 * 1.8),
        cloudCoverage: cur.cloud,
        aqi: aqiVal,
        aqiText: aqiText,
        rainProbability: days[0]?.day?.daily_chance_of_rain || 0,
        rainVolumeMm: days[0]?.day?.totalprecip_mm || 0,
        snowVolumeCm: days[0]?.day?.totalsnow_cm || 0
      },
      hourly: [],
      forecast: [],
      alerts: []
    };

    // Construct 24 Hours forecast from days[0] and days[1] (if available)
    const allHours = [];
    days.forEach(day => {
      if (day.hour) {
        allHours.push(...day.hour);
      }
    });

    // Handle local hour lookup
    let localHour = 0;
    try {
      localHour = new Date(loc.localtime.replace(/-/g, '/')).getHours();
    } catch(e) {
      localHour = new Date().getHours();
    }
    
    const sliceStart = allHours.findIndex(h => {
      try {
        const hTime = new Date(h.time.replace(/-/g, '/')).getHours();
        const hDate = h.time.split(' ')[0];
        const curDate = loc.localtime.split(' ')[0];
        return hDate === curDate && hTime >= localHour;
      } catch (e) {
        return false;
      }
    });

    const hoursToUse = sliceStart !== -1 ? allHours.slice(sliceStart, sliceStart + 24) : allHours.slice(0, 24);
    normalized.hourly = hoursToUse.map(h => ({
      time: h.time.split(' ')[1] || '00:00',
      tempC: Math.round(h.temp_c),
      tempF: Math.round(h.temp_f),
      condition: h.condition.text,
      icon: h.condition.icon,
      chanceOfRain: h.chance_of_rain || 0,
      windKph: h.wind_kph
    }));

    // Pad if hours count is short
    while (normalized.hourly.length < 24 && allHours.length > 0) {
      normalized.hourly.push(normalized.hourly[normalized.hourly.length % normalized.hourly.length]);
    }

    // Normalize Forecast (7 Days). If API returns less, pad with mock.
    days.forEach((day, index) => {
      normalized.forecast.push({
        dayName: index === 0 ? 'Today' : this.getDayName(day.date),
        date: day.date,
        maxTempC: Math.round(day.day.maxtemp_c),
        minTempC: Math.round(day.day.mintemp_c),
        maxTempF: Math.round(day.day.maxtemp_f),
        minTempF: Math.round(day.day.mintemp_f),
        condition: day.day.condition.text,
        icon: day.day.condition.icon,
        desc: day.day.condition.text
      });
    });

    // If forecast is less than 7 days, generate remainder based on last day
    const lastDayData = days[days.length - 1];
    let lastDate = new Date(lastDayData ? lastDayData.date : loc.localtime.split(' ')[0]);
    while (normalized.forecast.length < 7) {
      lastDate.setDate(lastDate.getDate() + 1);
      const dateStr = lastDate.toISOString().split('T')[0];
      const randomOffset = Math.sin(normalized.forecast.length) * 2;
      const baseMaxC = lastDayData ? lastDayData.day.maxtemp_c : cur.temp_c + 3;
      const baseMinC = lastDayData ? lastDayData.day.mintemp_c : cur.temp_c - 3;
      const maxC = Math.round(baseMaxC + randomOffset);
      const minC = Math.round(baseMinC + randomOffset);

      const weathers = [
        { text: 'Partly Cloudy', icon: 'https://cdn.weatherapi.com/weather/64x64/day/116.png' },
        { text: 'Sunny', icon: 'https://cdn.weatherapi.com/weather/64x64/day/113.png' },
        { text: 'Patchy rain nearby', icon: 'https://cdn.weatherapi.com/weather/64x64/day/176.png' },
        { text: 'Overcast', icon: 'https://cdn.weatherapi.com/weather/64x64/day/122.png' }
      ];
      const wIdx = Math.abs(Math.round(randomOffset * 3)) % weathers.length;

      normalized.forecast.push({
        dayName: this.getDayName(dateStr),
        date: dateStr,
        maxTempC: maxC,
        minTempC: minC,
        maxTempF: Math.round(maxC * 1.8 + 32),
        minTempF: Math.round(minC * 1.8 + 32),
        condition: weathers[wIdx].text,
        icon: weathers[wIdx].icon,
        desc: weathers[wIdx].text
      });
    }

    if (data.alerts && data.alerts.alert) {
      normalized.alerts = data.alerts.alert.map(a => ({
        headline: a.event || a.headline,
        desc: a.desc || a.instruction,
        severity: a.severity || 'Moderate'
      }));
    }

    return normalized;
  }

  /**
   * Fetch logic for OpenWeatherMap
   */
  async fetchFromOpenWeather(query, apiKey) {
    let lat, lon, cityName = query;
    const isCoords = query.includes(',');
    if (isCoords) {
      const parts = query.split(',');
      lat = parseFloat(parts[0]);
      lon = parseFloat(parts[1]);
    } else {
      const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(query)}&limit=1&appid=${apiKey}`;
      const geoRes = await fetch(geoUrl);
      if (!geoRes.ok) throw new Error('Geocoding failed');
      const geoData = await geoRes.json();
      if (!geoData || geoData.length === 0) throw new Error('City not found via OpenWeatherMap');
      lat = geoData[0].lat;
      lon = geoData[0].lon;
      cityName = geoData[0].name;
    }

    const curUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const curRes = await fetch(curUrl);
    if (!curRes.ok) throw new Error('Failed to fetch current weather');
    const curData = await curRes.json();

    const fcUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${apiKey}`;
    const fcRes = await fetch(fcUrl);
    if (!fcRes.ok) throw new Error('Failed to fetch forecast');
    const fcData = await fcRes.json();

    return this.normalizeOpenWeatherData(cityName, curData, fcData);
  }

  normalizeOpenWeatherData(cityName, cur, fc) {
    const sunriseTime = new Date(cur.sys.sunrise * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const sunsetTime = new Date(cur.sys.sunset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const iconCode = cur.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    const tempC = cur.main.temp;
    const tempF = tempC * 1.8 + 32;

    const normalized = {
      location: {
        name: cityName || cur.name,
        region: '',
        country: cur.sys.country,
        lat: cur.coord.lat,
        lon: cur.coord.lon,
        localTime: new Date(new Date().getTime() + (cur.timezone - 19800) * 1000).toISOString().replace('T', ' ').slice(0, 16)
      },
      current: {
        tempC: Math.round(tempC),
        tempF: Math.round(tempF),
        feelsLikeC: Math.round(cur.main.feels_like),
        feelsLikeF: Math.round(cur.main.feels_like * 1.8 + 32),
        condition: cur.weather[0].main,
        conditionCode: cur.weather[0].id,
        icon: iconUrl,
        humidity: cur.main.humidity,
        windKph: Math.round(cur.wind.speed * 3.6),
        windDir: this.degToCompass(cur.wind.deg),
        windDegree: cur.wind.deg || 0,
        gustKph: Math.round((cur.wind.gust || cur.wind.speed) * 3.6),
        pressureMb: cur.main.pressure,
        visibilityKm: (cur.visibility || 10000) / 1000,
        uvIndex: 0,
        sunrise: sunriseTime,
        sunset: sunsetTime,
        dayLength: this.calculateDayLength(sunriseTime, sunsetTime),
        dewPointC: Math.round(tempC - (100 - cur.main.humidity) / 5),
        dewPointF: Math.round(tempF - (100 - cur.main.humidity) / 5 * 1.8),
        cloudCoverage: cur.clouds.all,
        aqi: 50,
        aqiText: 'Good',
        rainProbability: 0,
        rainVolumeMm: cur.rain ? (cur.rain['1h'] || cur.rain['3h'] || 0) : 0,
        snowVolumeCm: cur.snow ? (cur.snow['1h'] || cur.snow['3h'] || 0) / 10 : 0
      },
      hourly: [],
      forecast: [],
      alerts: []
    };

    normalized.hourly = fc.list.slice(0, 8).map(item => {
      const hDate = new Date(item.dt * 1000);
      return {
        time: hDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        tempC: Math.round(item.main.temp),
        tempF: Math.round(item.main.temp * 1.8 + 32),
        condition: item.weather[0].main,
        icon: `https://openweathermap.org/img/wn/${item.weather[0].icon}.png`,
        chanceOfRain: Math.round((item.pop || 0) * 100),
        windKph: Math.round(item.wind.speed * 3.6)
      };
    });

    const dayGroups = {};
    fc.list.forEach(item => {
      const dateStr = new Date(item.dt * 1000).toISOString().split('T')[0];
      if (!dayGroups[dateStr]) {
        dayGroups[dateStr] = [];
      }
      dayGroups[dateStr].push(item);
    });

    Object.keys(dayGroups).forEach((dateStr, idx) => {
      const items = dayGroups[dateStr];
      const temps = items.map(i => i.main.temp);
      const maxC = Math.max(...temps);
      const minC = Math.min(...temps);
      const commonWeather = items[0].weather[0];

      normalized.forecast.push({
        dayName: idx === 0 ? 'Today' : this.getDayName(dateStr),
        date: dateStr,
        maxTempC: Math.round(maxC),
        minTempC: Math.round(minC),
        maxTempF: Math.round(maxC * 1.8 + 32),
        minTempF: Math.round(minC * 1.8 + 32),
        condition: commonWeather.main,
        icon: `https://openweathermap.org/img/wn/${commonWeather.icon}@2x.png`,
        desc: commonWeather.description
      });
    });

    let lastDate = new Date(normalized.forecast[normalized.forecast.length - 1].date);
    while (normalized.forecast.length < 7) {
      lastDate.setDate(lastDate.getDate() + 1);
      const dateStr = lastDate.toISOString().split('T')[0];
      const refDay = normalized.forecast[normalized.forecast.length - 1];
      normalized.forecast.push({
        dayName: this.getDayName(dateStr),
        date: dateStr,
        maxTempC: refDay.maxTempC,
        minTempC: refDay.minTempC - 2,
        maxTempF: refDay.maxTempF,
        minTempF: refDay.minTempF - 4,
        condition: refDay.condition,
        icon: refDay.icon,
        desc: refDay.desc
      });
    }

    return normalized;
  }

  /**
   * Mock weather data generator
   */
  async fetchMockWeather(query) {
    await new Promise(resolve => setTimeout(resolve, 800));

    let cityName = 'Hyderabad';
    let region = 'Telangana';
    let country = 'India';
    let lat = 17.3850;
    let lon = 78.4867;

    const isCoords = query.includes(',');
    if (isCoords) {
      const parts = query.split(',');
      lat = parseFloat(parts[0]);
      lon = parseFloat(parts[1]);
      cityName = `GPS Location`;
      country = 'Current';
    } else {
      cityName = query.split(',')[0].trim();
      cityName = cityName.charAt(0).toUpperCase() + cityName.slice(1);
    }

    let seed = 0;
    for (let i = 0; i < cityName.length; i++) {
      seed = cityName.charCodeAt(i) + ((seed << 5) - seed);
    }

    const getSeededRandom = (min, max, offset = 0) => {
      const x = Math.sin(seed + offset) * 10000;
      const r = x - Math.floor(x);
      return min + r * (max - min);
    };

    const presets = {
      'hyderabad': { lat: 17.385, lon: 78.4867, reg: 'Telangana', country: 'India', baseTemp: 32, humidity: 60, weather: 'Sunny' },
      'mumbai': { lat: 19.076, lon: 72.8777, reg: 'Maharashtra', country: 'India', baseTemp: 30, humidity: 85, weather: 'Rainy' },
      'tokyo': { lat: 35.6762, lon: 139.6503, reg: 'Tokyo', country: 'Japan', baseTemp: 18, humidity: 55, weather: 'Cloudy' },
      'london': { lat: 51.5074, lon: -0.1278, reg: 'Greater London', country: 'United Kingdom', baseTemp: 14, humidity: 75, weather: 'Drizzle' },
      'new york': { lat: 40.7128, lon: -74.0060, reg: 'New York', country: 'United States', baseTemp: 22, humidity: 50, weather: 'Partly Cloudy' },
      'sydney': { lat: -33.8688, lon: 151.2093, reg: 'New South Wales', country: 'Australia', baseTemp: 20, humidity: 62, weather: 'Sunny' },
      'reykjavik': { lat: 64.1466, lon: -21.9426, reg: 'Capital Region', country: 'Iceland', baseTemp: 4, humidity: 80, weather: 'Snow' },
      'cairo': { lat: 30.0444, lon: 31.2357, reg: 'Cairo', country: 'Egypt', baseTemp: 36, humidity: 35, weather: 'Sunny' }
    };

    const key = cityName.toLowerCase();
    let baseTemp = Math.round(getSeededRandom(10, 38, 1));
    let humidity = Math.round(getSeededRandom(20, 95, 2));
    let weatherType = 'Sunny';

    if (presets[key]) {
      lat = presets[key].lat;
      lon = presets[key].lon;
      region = presets[key].reg;
      country = presets[key].country;
      baseTemp = presets[key].baseTemp;
      humidity = presets[key].humidity;
      weatherType = presets[key].weather;
    } else if (!isCoords) {
      lat = getSeededRandom(-60, 70, 3);
      lon = getSeededRandom(-180, 180, 4);
      country = lat > 0 ? (lon > 0 ? 'Europe/Asia' : 'North America') : 'Southern Hemisphere';
      const types = ['Sunny', 'Cloudy', 'Rainy', 'Thunderstorm', 'Snow', 'Mist', 'Partly Cloudy'];
      const tIdx = Math.abs(Math.round(getSeededRandom(0, types.length - 1, 5)));
      weatherType = types[tIdx];
    }

    const weatherProfiles = {
      'Sunny': { text: 'Sunny', code: 1000, icon: 'https://cdn.weatherapi.com/weather/64x64/day/113.png' },
      'Partly Cloudy': { text: 'Partly Cloudy', code: 1003, icon: 'https://cdn.weatherapi.com/weather/64x64/day/116.png' },
      'Cloudy': { text: 'Overcast', code: 1009, icon: 'https://cdn.weatherapi.com/weather/64x64/day/122.png' },
      'Rainy': { text: 'Moderate Rain', code: 1189, icon: 'https://cdn.weatherapi.com/weather/64x64/day/296.png' },
      'Drizzle': { text: 'Patchy Light Drizzle', code: 1153, icon: 'https://cdn.weatherapi.com/weather/64x64/day/266.png' },
      'Thunderstorm': { text: 'Thunderstorm', code: 1276, icon: 'https://cdn.weatherapi.com/weather/64x64/day/389.png' },
      'Snow': { text: 'Moderate Snow', code: 1219, icon: 'https://cdn.weatherapi.com/weather/64x64/day/332.png' },
      'Mist': { text: 'Mist', code: 1030, icon: 'https://cdn.weatherapi.com/weather/64x64/day/143.png' }
    };

    const profile = weatherProfiles[weatherType] || weatherProfiles['Sunny'];
    const feelsLikeC = Math.round(baseTemp + getSeededRandom(-2, 3, 6));
    const windSpeed = Math.round(getSeededRandom(5, 45, 7));
    const windDirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const windDir = windDirs[Math.abs(Math.round(getSeededRandom(0, 7, 8)))];
    const windDegree = Math.abs(Math.round(getSeededRandom(0, 360, 9)));
    const pressure = Math.round(getSeededRandom(995, 1025, 10));
    const visibility = Math.round(getSeededRandom(2, 12, 11));
    const uvIndex = Math.round(getSeededRandom(0, 11, 12));
    const cloudCover = Math.round(getSeededRandom(0, 100, 13));
    const dewPoint = Math.round(baseTemp - (100 - humidity) / 5);
    const rainProb = weatherType === 'Sunny' ? 0 : (weatherType === 'Cloudy' ? 15 : (weatherType === 'Snow' ? 70 : 85));
    const rainVol = weatherType === 'Rainy' || weatherType === 'Thunderstorm' ? getSeededRandom(5, 35, 14).toFixed(1) : 0;
    const snowVol = weatherType === 'Snow' ? getSeededRandom(2, 15, 15).toFixed(1) : 0;

    const aqis = [25, 45, 78, 120, 180, 310];
    const aqiTexts = ['Good', 'Moderate', 'Unhealthy for Sensitive Groups', 'Unhealthy', 'Very Unhealthy', 'Hazardous'];
    const aqiIdx = Math.abs(Math.round(getSeededRandom(0, 5, 16)));

    const sunriseMin = Math.round(getSeededRandom(300, 380, 17));
    const sunsetMin = Math.round(getSeededRandom(1080, 1180, 18));
    const sunriseStr = `${Math.floor(sunriseMin / 60)}:${String(sunriseMin % 60).padStart(2, '0')} AM`;
    const sunsetStr = `${Math.floor(sunsetMin / 60) - 12}:${String(sunsetMin % 60).padStart(2, '0')} PM`;

    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const localTimeStr = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const normalized = {
      location: {
        name: cityName,
        region: region,
        country: country,
        lat: lat,
        lon: lon,
        localTime: localTimeStr
      },
      current: {
        tempC: baseTemp,
        tempF: Math.round(baseTemp * 1.8 + 32),
        feelsLikeC: feelsLikeC,
        feelsLikeF: Math.round(feelsLikeC * 1.8 + 32),
        condition: profile.text,
        conditionCode: profile.code,
        icon: profile.icon,
        humidity: humidity,
        windKph: windSpeed,
        windDir: windDir,
        windDegree: windDegree,
        gustKph: Math.round(windSpeed * getSeededRandom(1.1, 1.5, 19)),
        pressureMb: pressure,
        visibilityKm: visibility,
        uvIndex: uvIndex,
        sunrise: sunriseStr,
        sunset: sunsetStr,
        dayLength: this.calculateDayLength(sunriseStr, sunsetStr),
        dewPointC: dewPoint,
        dewPointF: Math.round(dewPoint * 1.8 + 32),
        cloudCoverage: cloudCover,
        aqi: aqis[aqiIdx],
        aqiText: aqiTexts[aqiIdx],
        rainProbability: rainProb,
        rainVolumeMm: parseFloat(rainVol),
        snowVolumeCm: parseFloat(snowVol)
      },
      hourly: [],
      forecast: [],
      alerts: []
    };

    const currentHour = now.getHours();
    for (let i = 0; i < 24; i++) {
      const hr = (currentHour + i) % 24;
      const hrStr = `${String(hr).padStart(2, '0')}:00`;

      const tempDiff = Math.sin((hr - 6) / 24 * 2 * Math.PI) * 4;
      const hTempC = Math.round(baseTemp + tempDiff);

      let hProfile = profile;
      if (hr < 5 || hr > 18) {
        if (weatherType === 'Sunny') {
          hProfile = { text: 'Clear', icon: 'https://cdn.weatherapi.com/weather/64x64/night/113.png' };
        } else if (weatherType === 'Partly Cloudy') {
          hProfile = { text: 'Partly Cloudy', icon: 'https://cdn.weatherapi.com/weather/64x64/night/116.png' };
        }
      }

      const hrSeed = 20 + i;
      const cRain = Math.max(0, Math.min(100, Math.round(rainProb + getSeededRandom(-15, 15, hrSeed))));

      normalized.hourly.push({
        time: hrStr,
        tempC: hTempC,
        tempF: Math.round(hTempC * 1.8 + 32),
        condition: hProfile.text,
        icon: hProfile.icon,
        chanceOfRain: cRain,
        windKph: Math.max(0, Math.round(windSpeed + getSeededRandom(-5, 5, hrSeed)))
      });
    }

    const daysList = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDayIdx = now.getDay();

    for (let i = 0; i < 7; i++) {
      const fDate = new Date();
      fDate.setDate(now.getDate() + i);
      const dateString = fDate.toISOString().split('T')[0];
      const dayName = i === 0 ? 'Today' : daysList[(currentDayIdx + i) % 7];

      const dayOffset = 30 + i;
      const fMaxC = Math.round(baseTemp + getSeededRandom(1, 5, dayOffset));
      const fMinC = Math.round(baseTemp - getSeededRandom(3, 7, dayOffset + 1));

      const mockWeathers = [
        { text: 'Sunny', icon: 'https://cdn.weatherapi.com/weather/64x64/day/113.png' },
        { text: 'Partly Cloudy', icon: 'https://cdn.weatherapi.com/weather/64x64/day/116.png' },
        { text: 'Overcast', icon: 'https://cdn.weatherapi.com/weather/64x64/day/122.png' },
        { text: 'Moderate Rain', icon: 'https://cdn.weatherapi.com/weather/64x64/day/296.png' },
        { text: 'Moderate Snow', icon: 'https://cdn.weatherapi.com/weather/64x64/day/332.png' }
      ];

      let fProfile = profile;
      if (i > 0) {
        let fIdx = Math.abs(Math.round(getSeededRandom(0, mockWeathers.length - 1, dayOffset + 2)));
        if (weatherType === 'Snow' && fIdx === 0) fIdx = 2;
        fProfile = mockWeathers[fIdx];
      }

      normalized.forecast.push({
        dayName: dayName,
        date: dateString,
        maxTempC: fMaxC,
        minTempC: fMinC,
        maxTempF: Math.round(fMaxC * 1.8 + 32),
        minTempF: Math.round(fMinC * 1.8 + 32),
        condition: fProfile.text,
        icon: fProfile.icon,
        desc: fProfile.text
      });
    }

    if (weatherType === 'Thunderstorm') {
      normalized.alerts.push({
        headline: 'Thunderstorm Warning',
        desc: 'Frequent cloud-to-ground lightning, localized heavy rain and gusty winds are expected in this region. Avoid outdoors.',
        severity: 'Severe'
      });
    } else if (weatherType === 'Rainy' && baseTemp > 25 && humidity > 85) {
      normalized.alerts.push({
        headline: 'Heavy Rain Alert',
        desc: 'Continuous precipitation may lead to localized urban flooding. Exercise caution during commute.',
        severity: 'Moderate'
      });
    } else if (baseTemp > 36) {
      normalized.alerts.push({
        headline: 'Heat Wave Warning',
        desc: 'Extremely high daytime temperatures. Stay hydrated, avoid direct sun exposure between 11 AM and 4 PM.',
        severity: 'Severe'
      });
    }

    return normalized;
  }

  degToCompass(num) {
    const val = Math.floor((num / 22.5) + 0.5);
    const arr = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return arr[(val % 16)];
  }

  getDayName(dateStr) {
    const d = new Date(dateStr.replace(/-/g, '/'));
    const daysList = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return daysList[d.getDay()];
  }

  calculateDayLength(sunrise, sunset) {
    try {
      const parseTime = (str) => {
        const [time, modifier] = str.split(' ');
        let [hours, minutes] = time.split(':');
        hours = parseInt(hours);
        minutes = parseInt(minutes);
        if (modifier === 'PM' && hours < 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;
        return hours * 60 + minutes;
      };
      const riseMin = parseTime(sunrise);
      const setMin = parseTime(sunset);
      const diffMin = setMin - riseMin;
      const h = Math.floor(diffMin / 60);
      const m = diffMin % 60;
      return `${h}h ${m}m`;
    } catch (e) {
      return '12h 00m';
    }
  }
}

window.weatherService = new WeatherService();
