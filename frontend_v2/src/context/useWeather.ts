import { useCallback, useEffect, useState } from 'react';
import { forecastUrl, readForecast } from '../engine/forecast';

type Pending = 'loading' | 'permission' | 'denied' | 'offline' | 'unsupported';
export type Weather = ({ status: 'ready'; source: 'api' } & ReturnType<typeof readForecast>) |
  { status: Pending; source: 'unavailable'; temperature_c: null; rain_probability: null };
const unavailable = (status: Pending): Weather => ({
  status, source: 'unavailable', temperature_c: null, rain_probability: null,
});

export function useWeather(enabled: boolean) {
  const [weather, setWeather] = useState<Weather>(() => unavailable('loading'));
  const [attempt, retry] = useState(0);
  const [asked, setAsked] = useState(false);
  const requestWeather = useCallback(() => { setAsked(true); retry(n => n + 1); }, []);

  useEffect(() => {
    if (!enabled) {
      setWeather(unavailable('loading'));
      setAsked(false);
      return;
    }
    if (!navigator.geolocation) {
      setWeather(unavailable('unsupported'));
      return;
    }
    let disposed = false;
    let permission: PermissionStatus | undefined;
    let fetching: AbortController | undefined;
    let revision = 0;
    let timer: number | undefined;
    let allowPrompt = asked;
    const finish = (state: Weather) => {
      setWeather(state);
      window.clearTimeout(timer);
      if (state.status === 'ready' || state.status === 'offline') {
        timer = window.setTimeout(refresh, state.status === 'ready' ? 15 * 60_000 : 120_000);
      }
    };
    function refresh() {
      if (disposed) return;
      const id = ++revision;
      fetching?.abort();
      if (permission?.state === 'denied') return finish(unavailable('denied'));
      if (permission?.state !== 'granted' && !allowPrompt) return finish(unavailable('permission'));
      allowPrompt = false;
      if (document.hidden) return;
      navigator.geolocation.getCurrentPosition(async ({ coords }) => {
        if (disposed || id !== revision) return;
        const controller = new AbortController();
        fetching = controller;
        const timeout = window.setTimeout(() => controller.abort(), 10000);
        try {
          const response = await fetch(forecastUrl(coords.latitude, coords.longitude), {
            signal: controller.signal, referrerPolicy: 'no-referrer', credentials: 'omit',
          });
          if (!response.ok) throw new Error('Weather request failed');
          const result = readForecast(await response.json());
          if (!disposed && id === revision) finish({ ...result, source: 'api', status: 'ready' });
        } catch {
          if (!disposed && id === revision) finish(unavailable('offline'));
        } finally { window.clearTimeout(timeout); }
      }, error => {
        if (!disposed && id === revision) finish(unavailable(error.code === 1 ? 'denied' : 'offline'));
      }, { maximumAge: 300000, timeout: 10000, enableHighAccuracy: false });
    }
    const resume = () => { if (!document.hidden) refresh(); };
    async function start() {
      try { permission = await navigator.permissions?.query({ name: 'geolocation' }); } catch { /* user gesture only */ }
      if (disposed) return;
      permission?.addEventListener('change', refresh);
      document.addEventListener('visibilitychange', resume);
      window.addEventListener('online', refresh);
      setWeather(unavailable('loading'));
      refresh();
    }
    void start();
    return () => {
      disposed = true;
      fetching?.abort();
      window.clearTimeout(timer);
      permission?.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', resume);
      window.removeEventListener('online', refresh);
    };
  }, [enabled, asked, attempt]);

  return { weather, requestWeather };
}
