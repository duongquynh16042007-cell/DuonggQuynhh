import type { Weather } from '../context/useWeather';

const messages = {
  loading: 'Đang cập nhật dự báo…',
  permission: 'Cần vị trí thiết bị để xem thời tiết tại khu vực của bạn.',
  denied: 'Bật quyền vị trí cho trang này trong trình duyệt và thiết bị, rồi thử lại.',
  offline: 'Chưa lấy được dự báo. Hãy kiểm tra định vị và kết nối mạng.',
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
