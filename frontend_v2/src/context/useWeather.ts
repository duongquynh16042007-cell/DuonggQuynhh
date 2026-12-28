import { useCallback, useEffect, useRef, useState } from 'react';
import { forecastUrl, readForecast } from '../engine/forecast';

type Pending = 'loading' | 'permission' | 'denied' | 'offline' | 'unsupported';
export type Weather = ({ status: 'ready'; source: 'api' } & ReturnType<typeof readForecast>) |
  { status: Pending; source: 'unavailable'; temperature_c: null; rain_probability: null };
const unavailable = (status: Pending): Weather => ({
  status, source: 'unavailable', temperature_c: null, rain_probability: null,
});

// Keep the location call in the original click handler. Some browsers drop
// the user gesture across a render or an asynchronous permissions query.
export function watchDeviceWeather(publish: (weather: Weather) => void,
  runtime = { navigator, document, window, fetch }) {
  const { navigator: device, document: page, window: host } = runtime;
  let disposed = false;
  let permission: PermissionStatus | undefined;
  let request: AbortController | undefined;
  let version = 0;
  let active = false;
  let timer: number | undefined;
  const invalidate = () => {
    version++;
    active = false;
    host.clearTimeout(timer);
    request?.abort();
  };
  function finish(state: Weather) {
    if (disposed) return;
    active = false;
    host.clearTimeout(timer);
    publish(state);
    if (disposed) return;
    // Without a Permissions API, never re-prompt in the background.
    if (state.status === 'ready' || state.status === 'offline') {
      timer = host.setTimeout(resume, state.status === 'ready' ? 900000 : 120000);
    }
  }
  function refresh(userGesture = false) {
    if (disposed) return;
    if (!device.geolocation) return finish(unavailable('unsupported'));
    if (permission?.state === 'denied' && !userGesture) {
      invalidate();
      return finish(unavailable('denied'));
    }
    if (page.hidden || active) return;
    if (!userGesture && permission?.state !== 'granted') return finish(unavailable('permission'));
    invalidate();
    active = true;
    const current = version;
    if (userGesture) publish(unavailable('loading'));
    function fail(code?: number) {
      if (!disposed && current === version) finish(unavailable(code === 1 ? 'denied' : 'offline'));
    }
    try {
      device.geolocation.getCurrentPosition(async ({ coords }) => {
        if (disposed || current !== version) return;
        const controller = new AbortController();
        request = controller;
        const timeout = host.setTimeout(() => controller.abort(), 10000);
        try {
          const response = await runtime.fetch(forecastUrl(coords.latitude, coords.longitude), {
            signal: controller.signal, referrerPolicy: 'no-referrer', credentials: 'omit',
          });
          if (!response.ok) throw new Error('Forecast unavailable');
          const result = readForecast(await response.json());
          if (!disposed && current === version) finish({ ...result, source: 'api', status: 'ready' });
        } catch { fail(); }
        finally { host.clearTimeout(timeout); }
      }, error => fail(error.code), { maximumAge: 300000, timeout: 10000, enableHighAccuracy: false });
    } catch { fail(); }
  }
  function onPermission() {
    if (permission?.state !== 'granted') {
      invalidate();
      finish(unavailable(permission?.state === 'denied' ? 'denied' : 'permission'));
    } else if (!active) refresh();
  }
  function resume() {
    if (!page.hidden && permission?.state === 'granted') refresh();
  }
  async function start() {
    if (!device.geolocation) return finish(unavailable('unsupported'));
    try { permission = await device.permissions?.query({ name: 'geolocation' }); } catch { /* gesture only */ }
    if (disposed) return;
    permission?.addEventListener?.('change', onPermission);
    page.addEventListener('visibilitychange', resume);
    host.addEventListener('online', resume);
    if (version === 0) refresh();
  }
  void start();
  return {
    request: () => refresh(true),
    stop() {
      disposed = true;
      invalidate();
      permission?.removeEventListener?.('change', onPermission);
      page.removeEventListener('visibilitychange', resume);
      host.removeEventListener('online', resume);
    },
  };
}

export function useWeather(enabled: boolean) {
  const [weather, setWeather] = useState<Weather>(() => unavailable('loading'));
  const controller = useRef<ReturnType<typeof watchDeviceWeather> | null>(null);
  const requestWeather = useCallback(() => controller.current?.request(), []);
  useEffect(() => {
    setWeather(unavailable('loading'));
    if (!enabled) return;
    const service = watchDeviceWeather(setWeather);
    controller.current = service;
    return () => {
      controller.current = null;
      service.stop();
    };
  }, [enabled]);
  return { weather, requestWeather };
}
