import type { Weather } from '../context/useWeather';

const messages = {
  loading: 'Đang cập nhật dự báo…',
  permission: 'Cần vị trí thiết bị để xem thời tiết tại khu vực của bạn.',
  denied: 'Vị trí đang tắt. Bạn vẫn có thể phối đồ theo phong cách.',
  offline: 'Chưa lấy được dự báo. Bạn vẫn có thể phối đồ.',
  unsupported: 'Thiết bị chưa hỗ trợ định vị trên trang này.',
};

export function ForecastStatus({ weather, request }: { weather: Weather; request: () => void }) {
  return <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs leading-relaxed text-muted">
    {weather.status !== 'ready' && <span role="status">{messages[weather.status]}</span>}
    {['permission', 'offline', 'denied'].includes(weather.status) &&
      <button type="button" onClick={request} className="cursor-pointer rounded-xl border border-line bg-white px-3 py-2 font-semibold text-brand-deep">
        {weather.status === 'permission' ? 'Dùng vị trí thiết bị' : 'Thử lại'}
      </button>}
    {(weather.status === 'ready' || weather.status === 'permission') &&
      <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        {weather.status === 'permission' ? 'Dự báo theo khu vực từ Open-Meteo' : 'Open-Meteo'}
      </a>}
  </div>;
}
