const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_QUALITY_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

const WEATHER_CURRENT = [
  'temperature_2m',
  'relative_humidity_2m',
  'apparent_temperature',
  'snowfall',
  'wind_speed_10m',
  'wind_direction_10m',
];

const WEATHER_HOURLY = [
  'temperature_2m',
  'relative_humidity_2m',
  'dew_point_2m',
  'visibility',
  'wind_speed_10m',
  'wind_direction_10m',
  'soil_temperature_0cm',
  'soil_moisture_0_to_1cm',
];

const AIR_CURRENT = ['pm10', 'pm2_5', 'us_aqi', 'carbon_monoxide', 'nitrogen_dioxide', 'sulphur_dioxide', 'ozone'];
const AIR_HOURLY = ['pm10', 'pm2_5', 'us_aqi'];

function parseBounds(bounds) {
  if (!bounds) throw new Error('bounds is required');
  const values = String(bounds).split(',').map(Number);
  if (values.length !== 4 || values.some((value) => !Number.isFinite(value))) {
    throw new Error('bounds must be south,west,north,east');
  }

  const [south, west, north, east] = values;
  if (south >= north || west >= east) throw new Error('bounds values are invalid');
  if (south < -90 || north > 90 || west < -180 || east > 180) throw new Error('bounds values are out of range');
  return { south, west, north, east };
}

function toQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) query.set(key, String(value));
  return query.toString();
}

async function getJson(url) {
  const response = await fetch(url, { headers: { accept: 'application/json' } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) {
    throw new Error(data.reason ?? `Open-Meteo request failed (${response.status})`);
  }
  return data;
}

function nearestLocation(locations, latitude, longitude) {
  let nearest = null;
  let distance = Number.POSITIVE_INFINITY;
  for (const location of locations) {
    const nextDistance = Math.abs(location.latitude - latitude) + Math.abs(location.longitude - longitude);
    if (nextDistance < distance) {
      nearest = location;
      distance = nextDistance;
    }
  }
  return nearest;
}

function average(values) {
  const valid = values.filter((value) => Number.isFinite(value));
  if (!valid.length) return null;
  return valid.reduce((sum, value) => sum + value, 0) / valid.length;
}

function round(value, digits = 1) {
  if (!Number.isFinite(value)) return null;
  return Number(value.toFixed(digits));
}

function normalizeWeather(location, visibilityLocation) {
  const current = location.current ?? {};
  const hourly = location.hourly ?? {};
  const visibilityCurrent = visibilityLocation?.current ?? {};
  const visibilityHourly = visibilityLocation?.hourly ?? {};
  const currentHour = hourly.time?.findIndex((time) => time >= current.time) ?? -1;
  const hourlyIndex = currentHour >= 0 ? currentHour : 0;
  return {
    latitude: location.latitude,
    longitude: location.longitude,
    elevation: location.elevation,
    observedAt: current.time ?? null,
    current: {
      temp: current.temperature_2m ?? null,
      humidity: current.relative_humidity_2m ?? null,
      apparentTemp: current.apparent_temperature ?? null,
      snowfall: current.snowfall ?? null,
      wind: current.wind_speed_10m ?? null,
      windDirection: current.wind_direction_10m ?? null,
      visibility: visibilityCurrent.visibility ?? hourly.visibility?.[hourlyIndex] ?? null,
      dewPoint: hourly.dew_point_2m?.[hourlyIndex] ?? null,
    },
    hourly: {
      time: hourly.time ?? [],
      temp: hourly.temperature_2m ?? [],
      humidity: hourly.relative_humidity_2m ?? [],
      dewPoint: hourly.dew_point_2m ?? [],
      visibility: visibilityHourly.visibility ?? hourly.visibility ?? [],
      wind: hourly.wind_speed_10m ?? [],
      windDirection: hourly.wind_direction_10m ?? [],
      soilTemp: hourly.soil_temperature_0cm ?? [],
      soilMoisture: hourly.soil_moisture_0_to_1cm ?? [],
    },
  };
}

function normalizeAir(location) {
  const current = location.current ?? {};
  const hourly = location.hourly ?? {};
  return {
    latitude: location.latitude,
    longitude: location.longitude,
    observedAt: current.time ?? null,
    current: {
      pm10: current.pm10 ?? null,
      pm25: current.pm2_5 ?? null,
      aqi: current.us_aqi ?? null,
      carbonMonoxide: current.carbon_monoxide ?? null,
      nitrogenDioxide: current.nitrogen_dioxide ?? null,
      sulphurDioxide: current.sulphur_dioxide ?? null,
      ozone: current.ozone ?? null,
    },
    hourly: {
      time: hourly.time ?? [],
      pm10: hourly.pm10 ?? [],
      pm25: hourly.pm2_5 ?? [],
      aqi: hourly.us_aqi ?? [],
    },
  };
}

function buildAreaSummary(locations) {
  const current = locations.map((location) => location.current);
  const hourlyLength = Math.min(...locations.map((location) => location.hourly.time.length));
  const airHourlyLength = Math.min(...locations.map((location) => location.airHourly?.time?.length ?? 0));
  const hourly = [];
  const airHourly = [];

  for (let index = 0; index < hourlyLength; index += 1) {
    hourly.push({
      time: locations[0].hourly.time[index],
      temp: round(average(locations.map((location) => location.hourly.temp[index]))),
      humidity: round(average(locations.map((location) => location.hourly.humidity[index]))),
      dewPoint: round(average(locations.map((location) => location.hourly.dewPoint[index]))),
      visibility: round(average(locations.map((location) => location.hourly.visibility[index]))),
      wind: round(average(locations.map((location) => location.hourly.wind[index]))),
      soilTemp: round(average(locations.map((location) => location.hourly.soilTemp[index]))),
      soilMoisture: round(average(locations.map((location) => location.hourly.soilMoisture[index])), 3),
    });
  }

  for (let index = 0; index < airHourlyLength; index += 1) {
    airHourly.push({
      time: locations[0].airHourly.time[index],
      pm10: round(average(locations.map((location) => location.airHourly.pm10[index]))),
      pm25: round(average(locations.map((location) => location.airHourly.pm25[index]))),
      aqi: round(average(locations.map((location) => location.airHourly.aqi[index]))),
    });
  }

  return {
    temp: round(average(current.map((value) => value.temp))),
    humidity: round(average(current.map((value) => value.humidity))),
    apparentTemp: round(average(current.map((value) => value.apparentTemp))),
    snowfall: round(average(current.map((value) => value.snowfall))),
    wind: round(average(current.map((value) => value.wind))),
    visibility: round(average(current.map((value) => value.visibility))),
    dewPoint: round(average(current.map((value) => value.dewPoint))),
    hourly,
    airHourly,
  };
}

export async function fetchOpenMeteoArea(rawBounds) {
  const bounds = parseBounds(rawBounds);
  const center = {
    latitude: (bounds.south + bounds.north) / 2,
    longitude: (bounds.west + bounds.east) / 2,
  };
  const boundingBox = `${bounds.south},${bounds.west},${bounds.north},${bounds.east}`;

  const weatherQuery = toQuery({
    latitude: center.latitude,
    longitude: center.longitude,
    bounding_box: boundingBox,
    models: 'ecmwf_ifs025',
    current: WEATHER_CURRENT.join(','),
    hourly: WEATHER_HOURLY.join(','),
    past_days: 7,
    forecast_days: 7,
    timezone: 'Asia/Kolkata',
  });

  const airQuery = toQuery({
    latitude: center.latitude,
    longitude: center.longitude,
    bounding_box: boundingBox,
    domains: 'cams_global',
    current: AIR_CURRENT.join(','),
    hourly: AIR_HOURLY.join(','),
    past_days: 7,
    forecast_days: 7,
    timezone: 'Asia/Kolkata',
  });

  const weatherResponse = await getJson(`${WEATHER_URL}?${weatherQuery}`);
  const weatherList = Array.isArray(weatherResponse) ? weatherResponse : [weatherResponse];
  const visibilityQuery = toQuery({
    latitude: weatherList.map((location) => location.latitude).join(','),
    longitude: weatherList.map((location) => location.longitude).join(','),
    current: 'visibility',
    hourly: 'visibility',
    past_days: 7,
    forecast_days: 7,
    timezone: 'Asia/Kolkata',
  });
  const [visibilityResponse, airResponse] = await Promise.all([
    getJson(`${WEATHER_URL}?${visibilityQuery}`),
    getJson(`${AIR_QUALITY_URL}?${airQuery}`),
  ]);

  const visibilityLocations = Array.isArray(visibilityResponse) ? visibilityResponse : [visibilityResponse];
  const weatherLocations = weatherList.map((weather) => {
    const visibility = nearestLocation(visibilityLocations, weather.latitude, weather.longitude);
    return normalizeWeather(weather, visibility);
  });
  const airLocations = (Array.isArray(airResponse) ? airResponse : [airResponse]).map(normalizeAir);
  const locations = weatherLocations.map((weather) => {
    const air = nearestLocation(airLocations, weather.latitude, weather.longitude);
    return { ...weather, air: air?.current ?? null, airHourly: air?.hourly ?? null };
  });
  const summary = buildAreaSummary(locations);

  return {
    bounds,
    source: 'Open-Meteo ECMWF weather + CAMS global air quality',
    observedAt: locations[0]?.observedAt ?? null,
    current: {
      ...summary,
      aqi: round(average(locations.map((location) => location.air?.aqi))),
      pm25: round(average(locations.map((location) => location.air?.pm25))),
      pm10: round(average(locations.map((location) => location.air?.pm10))),
    },
    hourly: summary.hourly,
    airHourly: summary.airHourly,
    locations,
  };
}
