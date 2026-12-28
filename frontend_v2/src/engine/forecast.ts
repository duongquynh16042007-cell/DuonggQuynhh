// The device supplies the position only. Discard exact coordinates before
// contacting the weather service. We don't persist the position or the URL.
export function forecastUrl(latitude: number, longitude: number) {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Invalid position');
  }
  const query = new URLSearchParams({
    latitude: latitude.toFixed(1), longitude: longitude.toFixed(1),
    current: 'temperature_2m', hourly: 'precipitation_probability',
    timeformat: 'unixtime', timezone: 'GMT', forecast_days: '2',
  });
  return 'https://api.open-meteo.com/v1/forecast?' + query;
}

export function readForecast(data: unknown, now = Date.now()) {
  const { current, hourly } = data as {
    current?: { temperature_2m: number; time: number };
    hourly?: { time: number[]; precipitation_probability: number[] };
  };
  if (!current || !Number.isFinite(current.temperature_2m) || !Number.isFinite(current.time) ||
      Math.abs(current.time * 1000 - now) > 3600000 ||
      !Array.isArray(hourly?.time) || !Array.isArray(hourly?.precipitation_probability)) {
    throw new Error('Forecast unavailable');
  }
  // Each hourly value represents the preceding hour. Take the highest hourly
  // risk over the next three end times, including a midnight date change.
  const hour = Math.floor(now / 3600000) * 3600;
  const chances = [1, 2, 3].map(i => hourly.precipitation_probability[hourly.time.indexOf(hour + i * 3600)]);
  if (chances.some(p => !Number.isFinite(p) || p < 0 || p > 100)) throw new Error('Missing rain forecast');
  return { temperature_c: Math.round(current.temperature_2m), rain_probability: Math.max(...chances) / 100 };
}
