import { useMemo, useState } from 'react';
import {
  addMonths,
  endOfMonth,
  format,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { BlockedDate, BusinessHour } from '../../types';
import { businessNow, businessToday } from '../../utils/businessTime';

interface CalendarProps {
  selected: Date | null;
  onSelect: (d: Date) => void;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  bookingNoticeHours: number;
  timeZone?: string;
}

export default function Calendar({
  selected,
  onSelect,
  businessHours,
  blockedDates,
  bookingNoticeHours,
  timeZone,
}: CalendarProps) {
  const today = businessToday(timeZone);
  const [month, setMonth] = useState<Date>(startOfOfMonth(selected ?? today));

  const days = useMemo(() => buildMonthGrid(month), [month]);

  const closedWeekdays = useMemo(() => {
    const open = new Set(businessHours.filter((h) => h.is_open).map((h) => h.weekday));
    return new Set([0, 1, 2, 3, 4, 5, 6].filter((d) => !open.has(d)));
  }, [businessHours]);

  const blockedSet = useMemo(
    () => new Set(blockedDates.map((b) => b.blocked_date)),
    [blockedDates]
  );

  const minBookable = useMemo(() => {
    const now = businessNow(timeZone);
    now.setHours(now.getHours() + (bookingNoticeHours || 0));
    return startOfDay(now);
  }, [bookingNoticeHours, timeZone]);

  const isUnavailable = (d: Date) => {
    if (!isSameMonth(d, month)) return true;
    if (isBefore(d, minBookable)) return true;
    if (closedWeekdays.has(d.getDay())) return true;
    if (blockedSet.has(format(d, 'yyyy-MM-dd'))) return true;
    return false;
  };

  return (
    <div className="rounded-2xl border border-mauve-200/50 bg-white/85 p-5 shadow-soft backdrop-blur">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, -1))}
          className="grid h-9 w-9 place-items-center rounded-full border border-mauve-200 text-espresso-700 transition hover:bg-blush-50"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="font-serif text-lg text-espresso-900">{format(month, 'MMMM yyyy')}</div>
        <button
          type="button"
          onClick={() => setMonth((m) => addMonths(m, 1))}
          className="grid h-9 w-9 place-items-center rounded-full border border-mauve-200 text-espresso-700 transition hover:bg-blush-50"
          aria-label="Next month"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-[0.18em] text-mauve-500">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          const inMonth = isSameMonth(d, month);
          const unavailable = isUnavailable(d);
          const isSelected = selected && isSameDay(d, selected);
          const isToday = isSameDay(d, today);
          return (
            <button
              key={i}
              type="button"
              disabled={unavailable}
              onClick={() => onSelect(d)}
              className={`group relative aspect-square rounded-xl text-sm transition-all duration-300 ${
                isSelected
                  ? 'bg-espresso-800 text-ivory-50 shadow-elegant'
                  : unavailable
                  ? `${inMonth ? 'text-espresso-400' : 'text-transparent'} cursor-not-allowed`
                  : 'text-espresso-800 hover:bg-blush-50 hover:text-espresso-900'
              } ${isToday && !isSelected ? 'ring-1 ring-mauve-300' : ''}`}
            >
              <span className="relative z-10">{format(d, 'd')}</span>
              {!unavailable && !isSelected && (
                <span className="absolute inset-x-3 bottom-1.5 h-px rounded-full bg-mauve-300/0 transition-all duration-300 group-hover:bg-mauve-300" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function startOfOfMonth(d: Date) {
  return startOfMonth(d);
}

function buildMonthGrid(month: Date): Date[] {
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const days: Date[] = [];

  const firstWeekday = start.getDay();
  for (let i = firstWeekday; i > 0; i--) {
    const d = new Date(start);
    d.setDate(start.getDate() - i);
    days.push(d);
  }

  for (let i = 0; i < end.getDate(); i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    days.push(d);
  }

  while (days.length % 7 !== 0) {
    const last = days[days.length - 1];
    const d = new Date(last);
    d.setDate(last.getDate() + 1);
    days.push(d);
  }

  // Always show 6 rows for stable height
  while (days.length < 42) {
    const last = days[days.length - 1];
    const d = new Date(last);
    d.setDate(last.getDate() + 1);
    days.push(d);
  }

  return days;
}
