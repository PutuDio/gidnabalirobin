'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from '../lib/i18n';
import { CloudSun, Sun, CloudRain, Droplets, Wind, Info, X } from 'lucide-react';

interface WeatherData {
  temp: number;
  condition: 'sunny' | 'cloudy' | 'rainy';
  description: string;
  humidity?: number;
  rainChance?: number;
  windKmh?: number;
  updatedAt: Date;
}

type Season = 'dry' | 'wet' | 'transition';
const BALI_LAT = -8.6705;
const BALI_LON = 115.2126;
const OPENWEATHER_API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_KEY ?? '';

function seasonForMonth(month: number): Season {
  if (month >= 4 && month <= 9) return 'dry';
  if (month === 3 || month === 10) return 'transition';
  return 'wet';
}

export default function WeatherWidget() {
  const { t, i18n } = useTranslation('common');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const season = seasonForMonth(Number(new Intl.DateTimeFormat('en', { month: 'numeric', timeZone: 'Asia/Makassar' }).format(new Date())));
  const seasonName = t(`weather.${season === 'dry' ? 'drySeason' : season === 'wet' ? 'wetSeason' : 'transitionSeason'}`);
  const seasonMonths = t(`weather.${season === 'dry' ? 'dryMonths' : season === 'wet' ? 'wetMonths' : 'transitionMonths'}`);
  const seasonAdvice = t(`weather.${season}Advice`);
  const rainAlert = weather?.condition === 'rainy' || (weather?.rainChance ?? 0) >= 50;
  const windAlert = (weather?.windKmh ?? 0) >= 25;
  const humidityAlert = (weather?.humidity ?? 0) >= 75;
  const practicalTip = rainAlert ? t('weather.rainTip') : windAlert ? t('weather.windTip') : humidityAlert ? t('weather.humidityTip') : t('weather.sunTip');
  const seaMessage = rainAlert || windAlert ? t('weather.seaWeatherWarning') : t('weather.seaNormalNote');

  useEffect(() => {
    const fallback = () => setWeather({ temp: 29, condition: 'sunny', description: t('weather.sunny'), updatedAt: new Date() });
    if (!OPENWEATHER_API_KEY) {
      fallback();
      setLoading(false);
      return;
    }
    const current = fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${BALI_LAT}&lon=${BALI_LON}&units=metric&appid=${OPENWEATHER_API_KEY}`).then(response => response.ok ? response.json() : Promise.reject(new Error('current weather unavailable')));
    const forecast = fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${BALI_LAT}&lon=${BALI_LON}&units=metric&appid=${OPENWEATHER_API_KEY}`).then(response => response.ok ? response.json() : null).catch(() => null);
    Promise.all([current, forecast])
      .then(([json, forecastData]) => {
        const main = String(json.weather?.[0]?.main ?? '').toLowerCase();
        const condition: WeatherData['condition'] = main.includes('rain') || main.includes('storm') || main.includes('drizzle') ? 'rainy' : main.includes('cloud') ? 'cloudy' : 'sunny';
        const nextForecast = forecastData?.list?.find((item: { dt?: number }) => Number(item.dt) >= Date.now() / 1000);
        setWeather({ temp: Math.round(json.main.temp), condition, description: t(`weather.${condition}`), humidity: Number.isFinite(json.main.humidity) ? json.main.humidity : undefined, rainChance: Number.isFinite(nextForecast?.pop) ? Math.round(nextForecast.pop * 100) : undefined, windKmh: Number.isFinite(json.wind?.speed) ? Math.round(json.wind.speed * 3.6) : undefined, updatedAt: new Date() });
      })
      .catch(fallback)
      .finally(() => setLoading(false));
  }, [i18n.language]);

  useEffect(() => {
    if (!detailsOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetailsOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, [detailsOpen]);

  const Icon = weather?.condition === 'cloudy' ? CloudSun : weather?.condition === 'rainy' ? CloudRain : Sun;
  if (loading || !weather) return null;

  return (
    <>
      <div className="mb-4 inline-flex md:mb-0 md:absolute md:top-28 md:right-8 lg:right-12 z-30">
        <button type="button" onClick={() => setDetailsOpen(true)} className="flex items-center gap-2.5 rounded-full border border-white/15 bg-black/35 px-4 py-2 text-left text-sm text-white shadow-lg backdrop-blur-md transition hover:bg-black/50" aria-haspopup="dialog">
          <Icon className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <span className="font-semibold">{weather.temp}°C</span>
          <span className="text-white/50">·</span>
          <span className="text-xs text-white/75">{weather.description}</span>
          <Info className="h-4 w-4 text-primary" aria-hidden="true" />
        </button>
      </div>
      {detailsOpen && <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-20 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="weather-title" onClick={() => setDetailsOpen(false)}>
        <div className="w-full max-w-lg rounded-2xl border border-border bg-white p-5 text-gray-900 shadow-2xl md:p-7" onClick={event => event.stopPropagation()}>
          <div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-gray-500">{t('weather.label')}</p><h2 id="weather-title" className="mt-2 text-2xl font-bold">{seasonName}</h2><p className="mt-1 text-sm text-gray-500">{seasonMonths}</p></div><button type="button" onClick={() => setDetailsOpen(false)} className="rounded-full border border-border p-2 text-gray-600 hover:bg-gray-100" aria-label={t('weather.close')}><X size={18} /></button></div>
          <div className="mt-5 rounded-xl bg-neutral p-4"><h3 className="font-semibold">{t('weather.currentConditions')}</h3><div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4"><span className="flex items-center gap-2"><Icon size={16} />{weather.temp}°C</span><span className="flex items-center gap-2"><Droplets size={16} />{weather.humidity !== undefined ? `${weather.humidity}%` : t('weather.notAvailable')}</span><span>{t('weather.rainChance')}: {weather.rainChance !== undefined ? `${weather.rainChance}%` : t('weather.notAvailable')}</span><span className="flex items-center gap-2"><Wind size={16} />{weather.windKmh !== undefined ? `${weather.windKmh} km/h` : t('weather.notAvailable')}</span></div></div>
          <div className="mt-5 space-y-4 text-sm leading-relaxed"><section><h3 className="font-semibold">{t('weather.seasonAdviceTitle')}</h3><p className="mt-1 text-gray-600">{seasonAdvice}</p></section><section><h3 className="font-semibold">{t('weather.seaTitle')}</h3><p className="mt-1 text-gray-600">{t('weather.seaAdvice')}</p><p className="mt-2 text-gray-600">{seaMessage}</p></section><section><h3 className="font-semibold">{t('weather.travelTipsTitle')}</h3><p className="mt-1 text-gray-600">{practicalTip}</p></section></div>
          <p className="mt-5 border-t border-border pt-4 text-xs leading-relaxed text-gray-500">{t('weather.disclaimer')}</p>
          <p className="mt-2 text-right text-xs text-gray-400">{t('weather.updated')}: {weather.updatedAt.toLocaleTimeString(i18n.language === 'ru' ? 'ru-RU' : 'en-US', { hour: '2-digit', minute: '2-digit' })}</p>
        </div>
      </div>}
    </>
  );
}
