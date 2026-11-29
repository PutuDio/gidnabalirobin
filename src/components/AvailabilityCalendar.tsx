'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from '../lib/i18n';

const weekdayKeys = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const monthKeys = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'] as const;
function dateKey(month: number, day: number) { return `${month}-${day}`; }

export default function AvailabilityCalendar() {
  const { t, whatsappNumber, i18n } = useTranslation('common');
  const lang = i18n.language as 'en' | 'ru';
  const currentYear = new Date().getFullYear();
  const maxYear = currentYear + 2;
  const [year, setYear] = useState(currentYear);
  const [selected, setSelected] = useState<{ month: number; day: number } | null>(() => {
    const now = new Date();
    return { month: now.getMonth(), day: now.getDate() };
  });
  const [miniMonth, setMiniMonth] = useState(() => new Date().getMonth());
  const [bookedDates, setBookedDates] = useState<Set<string>>(new Set());
  const [leftColumnHeight, setLeftColumnHeight] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const leftColumnRef = useRef<HTMLDivElement>(null);
  const calendarScrollRef = useRef<HTMLDivElement>(null);
  const miniDays = new Date(year, miniMonth + 1, 0).getDate();
  const isBooked = (month: number, day: number) => bookedDates.has(`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/booked-dates?from=${year}-01-01&to=${year}-12-31`, { signal: controller.signal })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('booked dates request failed')))
      .then(data => setBookedDates(new Set<string>((data.dates ?? []).map((row: { date: string }) => row.date))))
      .catch(error => { if (error.name !== 'AbortError') console.warn('Booked dates unavailable:', error); });
    return () => controller.abort();
  }, [year]);
  useEffect(() => {
    const element = leftColumnRef.current;
    if (!element) return;
    const updateHeight = () => setLeftColumnHeight(element.getBoundingClientRect().height);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1280);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  useEffect(() => {
    const now = new Date();
    const timer = setTimeout(() => {
      const isSm = typeof window !== 'undefined' && window.innerWidth < 640;
      const colWidth = isSm ? 68 : 118;
      const offset = isSm ? 80 : 180;
      calendarScrollRef.current?.scrollTo({
        left: Math.max(0, (now.getDate() - 1) * colWidth - offset),
        top: now.getMonth() * (isSm ? 56 : 72),
        behavior: 'smooth'
      });
    }, 150);
    return () => clearTimeout(timer);
  }, []);
  const miniOffset = (new Date(year, miniMonth, 1).getDay() + 6) % 7;
  const miniCells = useMemo(() => Array.from({ length: miniOffset + miniDays }, (_, i) => i < miniOffset ? null : i - miniOffset + 1), [miniDays, miniOffset]);
  const selectDate = (month: number, day: number) => {
    setSelected({ month, day });
    setMiniMonth(month);
    const isSm = typeof window !== 'undefined' && window.innerWidth < 640;
    const colWidth = isSm ? 68 : 118;
    const offset = isSm ? 80 : 180;
    requestAnimationFrame(() => calendarScrollRef.current?.scrollTo({ left: Math.max(0, (day - 1) * colWidth - offset), top: month * (isSm ? 56 : 72), behavior: 'smooth' }));
  };
  const moveMiniMonth = (delta: number) => {
    const next = new Date(year, miniMonth + delta, 1);
    const nextYear = Math.min(maxYear, Math.max(currentYear, next.getFullYear()));
    setYear(nextYear);
    setMiniMonth(nextYear === next.getFullYear() ? next.getMonth() : nextYear === currentYear ? 0 : 11);
  };
  const selectedKey = selected ? dateKey(selected.month, selected.day) : '';
  const selectedIsBooked = selected ? isBooked(selected.month, selected.day) : false;
  const selectedDate = selected ? `${year}-${String(selected.month + 1).padStart(2, '0')}-${String(selected.day).padStart(2, '0')}` : '';
  const whatsappText = lang === 'ru' ? `Здравствуйте! Я хочу забронировать тур на ${selectedDate}.` : `Hi! I would like to book a tour on ${selectedDate}.`;
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`;
  const monthLabel = (month: number) => new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'en-US', { month: 'long' }).format(new Date(year, month, 1));

  return (
    <section className="bg-neutral py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 min-w-0">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.18em] text-muted mb-4">{t('calendar.eyebrow')}</p>
          <h1 className="text-4xl md:text-6xl font-bold text-foreground tracking-tight mb-5">{t('calendar.title')}</h1>
          <p className="text-muted leading-relaxed">{t('calendar.description')}</p>
        </div>
        <div className="grid gap-6 items-start min-w-0 w-full xl:grid-cols-[250px_minmax(0,1fr)]">
          <div ref={leftColumnRef} className="space-y-6 min-w-0 w-full">
            <div className="calendar-panel rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-5"><button type="button" onClick={() => moveMiniMonth(-1)} className="h-8 w-8 rounded-full border border-border text-[#111] flex items-center justify-center" aria-label={t('calendar.previousMonth')}><ChevronLeft size={16} /></button><h2 className="font-bold text-[#111]">{monthLabel(miniMonth)} {year}</h2><button type="button" onClick={() => moveMiniMonth(1)} className="h-8 w-8 rounded-full border border-border text-[#111] flex items-center justify-center" aria-label={t('calendar.nextMonth')}><ChevronRight size={16} /></button></div>
              <div className="grid grid-cols-7 gap-1 mb-2">{weekdayKeys.map(key => <span key={key} className="text-center text-[10px] font-semibold text-[#6b7280]">{t(`calendar.weekdays.${key}`)}</span>)}</div>
              <div className="grid grid-cols-7 gap-1">{miniCells.map((day, index) => day === null ? <span key={`empty-${index}`} className="h-8" /> : <button key={day} type="button" onClick={() => selectDate(miniMonth, day)} aria-label={`${year}-${miniMonth + 1}-${day}`} className={`h-8 rounded-lg text-xs ${selected?.month === miniMonth && selected.day === day ? isBooked(miniMonth, day) ? 'bg-red-600 text-white' : 'bg-primary text-black' : isBooked(miniMonth, day) ? 'bg-red-100 text-red-700' : 'text-[#111] hover:bg-neutral'}`}>{day}</button>)}</div>
            </div>
            <div className="calendar-panel rounded-2xl border border-border p-5"><h2 className="text-xl font-bold text-[#111] mb-3">{t('calendar.bookingTitle')}</h2><p className="calendar-panel-muted text-sm leading-relaxed mb-5">{selectedDate ? t('calendar.selectedDate', { date: selectedDate }) : t('calendar.chooseDate')}</p><a href={selectedDate && !selectedIsBooked ? whatsappLink : undefined} aria-disabled={!selectedDate || selectedIsBooked} className={`flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${selectedDate && !selectedIsBooked ? 'bg-primary text-black' : 'bg-neutral text-muted pointer-events-none'}`}><Check size={16} />{t('calendar.bookOnWhatsApp')}</a></div>
            <div className="calendar-panel rounded-2xl border border-border p-5"><h2 className="text-lg font-bold text-[#111] mb-3">{selectedIsBooked ? t('calendar.alreadyBooked') : selectedDate ? t('calendar.availableDate') : t('calendar.bookingDetails')}</h2><p className="calendar-panel-muted text-sm">{selectedIsBooked ? t('calendar.alreadyBooked') : selectedDate ? t('calendar.availableDescription') : t('calendar.detailsPrompt')}</p></div>
          </div>
          <div className="calendar-panel flex min-h-0 min-w-0 w-full max-w-full flex-col rounded-2xl border border-border p-4 sm:p-5 md:p-7 overflow-hidden" style={{ height: isDesktop && leftColumnHeight ? leftColumnHeight : 'auto' }}>
            <div className="flex items-center justify-between mb-4 sm:mb-6"><div className="flex items-center gap-3"><button type="button" disabled={year <= currentYear} onClick={() => setYear(value => Math.max(currentYear, value - 1))} className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-border text-[#111] flex items-center justify-center disabled:opacity-30" aria-label={t('calendar.previousYear')}><ChevronLeft size={18} /></button><h2 className="text-xl sm:text-2xl font-bold text-[#111]">{year}</h2><button type="button" disabled={year >= maxYear} onClick={() => setYear(value => Math.min(maxYear, value + 1))} className="h-9 w-9 sm:h-10 sm:w-10 rounded-full border border-border text-[#111] flex items-center justify-center disabled:opacity-30" aria-label={t('calendar.nextYear')}><ChevronRight size={18} /></button></div><span className="text-xs text-[#6b7280] xl:hidden">{lang === 'ru' ? '↔ Листайте' : '↔ Swipe'}</span></div>
            <div ref={calendarScrollRef} className="min-h-0 max-h-[500px] xl:max-h-none flex-1 overflow-x-auto overflow-y-auto max-w-full touch-pan-x"><div className="w-max pb-2"><div className="sticky top-0 z-20 grid grid-cols-[85px_repeat(31,60px)] sm:grid-cols-[110px_repeat(31,110px)] gap-1.5 sm:gap-2 bg-white mb-2"><span className="sticky left-0 z-30 bg-white text-xs font-semibold text-[#6b7280] py-1">{t('calendar.month')}</span>{Array.from({ length: 31 }, (_, day) => <span key={day} className="text-center text-xs font-semibold text-[#6b7280] py-1">{day + 1}</span>)}</div><div className="space-y-1.5 sm:space-y-2">{monthKeys.map((key, month) => <div key={key} className="grid grid-cols-[85px_repeat(31,60px)] sm:grid-cols-[110px_repeat(31,110px)] gap-1.5 sm:gap-2"><span className="sticky left-0 z-10 flex items-center bg-white text-xs sm:text-sm font-semibold text-[#111] pr-1">{t(`calendar.months.${key}`)}</span>{Array.from({ length: 31 }, (_, index) => { const day = index + 1; const valid = day <= new Date(year, month + 1, 0).getDate(); const booked = isBooked(month, day); const active = selectedKey === dateKey(month, day); const className = `relative h-11 sm:h-16 rounded-md border border-border text-xs ${booked && active ? 'bg-red-600 text-white ring-2 ring-red-700' : booked ? 'bg-red-100 text-red-700' : active ? 'bg-primary text-black ring-2 ring-primary' : 'bg-white text-[#111] hover:bg-primary/30'}`; return valid ? <button key={day} type="button" onClick={() => selectDate(month, day)} aria-label={`${monthLabel(month)} ${day}${booked ? `, ${t('calendar.booked')}` : ''}`} className={className} /> : <span key={day} aria-hidden="true" className="h-11 sm:h-16 rounded-md border border-border bg-neutral/40" />; })}</div>)}</div></div></div>
          </div>
        </div>
      </div>
    </section>
  );
}
