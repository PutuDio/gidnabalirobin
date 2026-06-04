'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Currency = 'RUB' | 'USD';

interface CurrencyContextProps {
  currency:       Currency;
  toggleCurrency: () => void;
  rubRate:        number;          // kurs USD→RUB live, fallback 92
  rateLoading:    boolean;
  rateUpdatedAt:  string | null;   // waktu update terakhir, e.g. "2025-05-26"
}

const CurrencyContext = createContext<CurrencyContextProps | undefined>(undefined);

// ExchangeRate-API (Open Access) — gratis, tanpa key
// Update setiap 24 jam
const API_URL         = 'https://open.er-api.com/v6/latest/USD';
const FALLBACK_RATE   = 92;
const CACHE_KEY       = 'rub_rate_cache'; // localStorage cache biar tidak fetch terus

export const CurrencyProvider = ({ children }: { children: ReactNode }) => {
  const [currency,      setCurrency]      = useState<Currency>('USD');
  const [rubRate,       setRubRate]       = useState<number>(FALLBACK_RATE);
  const [rateLoading,   setRateLoading]   = useState(true);
  const [rateUpdatedAt, setRateUpdatedAt] = useState<string | null>(null);

  useEffect(() => {
    const fetchRate = async () => {
      try {
        // Cek cache localStorage dulu — kalau masih hari yang sama, pakai cache
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          const { rate, date } = JSON.parse(cached);
          const today = new Date().toISOString().slice(0, 10);
          if (date === today && rate > 0) {
            setRubRate(rate);
            setRateUpdatedAt(date);
            setRateLoading(false);
            return;
          }
        }

        // Fetch dari ExchangeRate-API
        const res  = await fetch(API_URL);
        if (!res.ok) throw new Error('fetch failed');
        const data = await res.json();
        const rate = data?.rates?.RUB as number;

        if (rate && rate > 0) {
          const updateDate = data.time_last_update_unix
            ? new Date(data.time_last_update_unix * 1000).toISOString().slice(0, 10)
            : new Date().toISOString().slice(0, 10);
          setRubRate(rate);
          setRateUpdatedAt(updateDate);
          // Simpan ke cache
          localStorage.setItem(CACHE_KEY, JSON.stringify({ rate, date: updateDate }));
        }
      } catch {
        // Kalau gagal → tetap pakai fallback 92
        console.warn('Exchange rate fetch failed, using fallback rate:', FALLBACK_RATE);
      } finally {
        setRateLoading(false);
      }
    };

    fetchRate();
  }, []);

  const toggleCurrency = () => setCurrency(prev => prev === 'USD' ? 'RUB' : 'USD');

  return (
    <CurrencyContext.Provider value={{ currency, toggleCurrency, rubRate, rateLoading, rateUpdatedAt }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = (): CurrencyContextProps => {
  const context = useContext(CurrencyContext);
  if (!context) throw new Error('useCurrency must be used within a CurrencyProvider');
  return context;
};