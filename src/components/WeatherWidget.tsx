'use client';
import { useEffect, useState } from 'react';
import { useTranslation } from '../lib/i18n';
import { CloudSun, Sun, CloudRain } from 'lucide-react';

interface WeatherData {
  temp: number;
  condition: 'sunny' | 'cloudy' | 'rainy';
  description: string;
}

const BALI_LAT = -8.6705;
const BALI_LON = 115.2126;
const OPENWEATHER_API_KEY = process.env.NEXT_PUBLIC_OPENWEATHER_KEY ?? '';

export default function WeatherWidget() {
  const { t } = useTranslation('common');
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!OPENWEATHER_API_KEY) {
      setWeather({ temp: 30, condition: 'sunny', description: t('weather.sunny') });
      setLoading(false);
      return;
    }
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${BALI_LAT}&lon=${BALI_LON}&units=metric&appid=${OPENWEATHER_API_KEY}`;
    fetch(url)
      .then(res => { if (!res.ok) throw new Error('API error'); return res.json(); })
      .then(json => {
        const main = json.weather[0].main.toLowerCase();
        let condition: WeatherData['condition'] = 'sunny';
        if (main.includes('cloud')) condition = 'cloudy';
        if (main.includes('rain') || main.includes('storm') || main.includes('drizzle')) condition = 'rainy';
        const descMap = { sunny: t('weather.sunny'), cloudy: t('weather.cloudy'), rainy: t('weather.rainy') };
        setWeather({ temp: Math.round(json.main.temp), condition, description: descMap[condition] });
      })
      .catch(() => setWeather({ temp: 29, condition: 'sunny', description: t('weather.sunny') }))
      .finally(() => setLoading(false));
  }, [t]);

  const Icon = () => {
    if (!weather) return null;
    if (weather.condition === 'cloudy') return <CloudSun className="w-4 h-4 text-blue-300" />;
    if (weather.condition === 'rainy') return <CloudRain className="w-4 h-4 text-indigo-300" />;
    return <Sun className="w-4 h-4 text-amber-300" />;
  };

  if (loading || !weather) return null;

  return (
    <div className="absolute top-24 right-4 md:right-8 z-30 flex items-center gap-2.5 bg-black/30 backdrop-blur-md px-4 py-2.5 rounded-full border border-white/15 text-sm text-white shadow-lg">
      <Icon />
      <span className="font-semibold">{weather.temp}°C</span>
      <span className="text-white/50">·</span>
      <span className="text-white/75 text-xs">{weather.description}</span>
    </div>
  );
}