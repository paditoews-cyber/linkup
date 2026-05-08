'use client';
import { useState } from 'react';
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, isToday, addMonths, subMonths,
} from 'date-fns';
import { de } from 'date-fns/locale';

interface Props {
  value: Date | null;
  onChange: (d: Date) => void;
  onClose: () => void;
}

export default function DateTimePicker({ value, onChange, onClose }: Props) {
  const now = new Date();
  const [viewMonth, setViewMonth] = useState(value ?? now);
  const [selected, setSelected] = useState<Date | null>(value);
  const [hour, setHour] = useState(value ? value.getHours() : now.getHours());
  const [minute, setMinute] = useState(value ? Math.floor(value.getMinutes() / 5) * 5 : 0);

  const monthStart = startOfMonth(viewMonth);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calStart, end: calEnd });

  const confirm = () => {
    if (!selected) return;
    const d = new Date(selected);
    d.setHours(hour, minute, 0, 0);
    onChange(d);
    onClose();
  };

  const adj = (setter: (v: number) => void, val: number, min: number, max: number) =>
    setter(((val - min + (max - min + 1)) % (max - min + 1)) + min);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-[#1e2128] rounded-t-3xl pb-8 px-4 pt-5">
        {/* Handle */}
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />

        {/* Month navigation */}
        <div className="flex items-center justify-between mb-4 px-1">
          <button
            onClick={() => setViewMonth(subMonths(viewMonth, 1))}
            className="p-2 text-white/50 hover:text-white transition-colors rounded-xl hover:bg-white/8"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
            </svg>
          </button>
          <span className="font-semibold text-white text-base">
            {format(viewMonth, 'MMMM yyyy', { locale: de })}
          </span>
          <button
            onClick={() => setViewMonth(addMonths(viewMonth, 1))}
            className="p-2 text-white/50 hover:text-white transition-colors rounded-xl hover:bg-white/8"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
              <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 mb-2">
          {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => (
            <div key={d} className="text-center text-xs font-medium text-white/30 py-1">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-y-1 mb-5">
          {days.map(day => {
            const inMonth = isSameMonth(day, viewMonth);
            const isSelected = selected ? isSameDay(day, selected) : false;
            const todayDay = isToday(day);
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelected(day)}
                className={`mx-auto w-9 h-9 flex items-center justify-center rounded-full text-sm transition-all font-medium ${
                  isSelected
                    ? 'bg-[#7C5CBF] text-white'
                    : todayDay && inMonth
                    ? 'text-[#7C5CBF] border border-[#7C5CBF]/40'
                    : inMonth
                    ? 'text-white hover:bg-white/10'
                    : 'text-white/20'
                }`}
              >
                {format(day, 'd')}
              </button>
            );
          })}
        </div>

        {/* Time picker */}
        <div className="bg-[#252830] rounded-2xl p-4 mb-5">
          <p className="text-xs font-semibold text-white/40 uppercase tracking-wide mb-3 text-center">Uhrzeit</p>
          <div className="flex items-center justify-center gap-4">
            {/* Hours */}
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => adj(setHour, hour + 1, 0, 23)}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/8 text-white/60 hover:text-white hover:bg-white/12 transition-all active:scale-95"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z" clipRule="evenodd" />
                </svg>
              </button>
              <span className="text-3xl font-bold text-white w-14 text-center tabular-nums">
                {String(hour).padStart(2, '0')}
              </span>
              <button
                onClick={() => adj(setHour, hour - 1, 0, 23)}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/8 text-white/60 hover:text-white hover:bg-white/12 transition-all active:scale-95"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            <span className="text-3xl font-bold text-white/40 mb-0.5">:</span>

            {/* Minutes */}
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => adj(setMinute, minute + 5, 0, 55)}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/8 text-white/60 hover:text-white hover:bg-white/12 transition-all active:scale-95"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M10 17a.75.75 0 01-.75-.75V5.612L5.29 9.77a.75.75 0 01-1.08-1.04l5.25-5.5a.75.75 0 011.08 0l5.25 5.5a.75.75 0 11-1.08 1.04l-3.96-4.158V16.25A.75.75 0 0110 17z" clipRule="evenodd" />
                </svg>
              </button>
              <span className="text-3xl font-bold text-white w-14 text-center tabular-nums">
                {String(minute).padStart(2, '0')}
              </span>
              <button
                onClick={() => adj(setMinute, minute - 5, 0, 55)}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-white/8 text-white/60 hover:text-white hover:bg-white/12 transition-all active:scale-95"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                  <path fillRule="evenodd" d="M10 3a.75.75 0 01.75.75v10.638l3.96-4.158a.75.75 0 111.08 1.04l-5.25 5.5a.75.75 0 01-1.08 0l-5.25-5.5a.75.75 0 111.08-1.04l3.96 4.158V3.75A.75.75 0 0110 3z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Confirm */}
        <button
          onClick={confirm}
          disabled={!selected}
          className="w-full py-4 bg-[#7C5CBF] disabled:bg-white/10 disabled:text-white/30 rounded-2xl text-white font-semibold text-base transition-colors active:scale-[0.98]"
        >
          {selected
            ? `${format(selected, 'EEE, dd. MMM', { locale: de })} · ${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')} Uhr`
            : 'Datum wählen'}
        </button>
      </div>
    </div>
  );
}
