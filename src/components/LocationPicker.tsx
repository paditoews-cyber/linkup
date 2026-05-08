'use client';
import { useState, useEffect, useRef } from 'react';

export interface LocationResult {
  display: string;       // Kurzname z.B. "München"
  address: string;       // Volle Adresse
  lat: number;
  lng: number;
}

interface Props {
  value: LocationResult | null;
  onChange: (loc: LocationResult) => void;
}

export default function LocationPicker({ value, onChange }: Props) {
  const [query, setQuery] = useState(value?.address ?? '');
  const [results, setResults] = useState<LocationResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) setQuery(value.address);
  }, [value]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (wrapper.current && !wrapper.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const search = (q: string) => {
    setQuery(q);
    if (timer.current) clearTimeout(timer.current);
    if (q.length < 3) { setResults([]); setOpen(false); return; }
    timer.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&addressdetails=1&limit=5`,
          { headers: { 'Accept-Language': 'de' } },
        );
        const data = await res.json();
        setResults(data.map((r: NominatimResult) => ({
          display: shortName(r),
          address: r.display_name,
          lat: parseFloat(r.lat),
          lng: parseFloat(r.lon),
        })));
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 350);
  };

  const select = (loc: LocationResult) => {
    onChange(loc);
    setQuery(loc.address);
    setOpen(false);
  };

  return (
    <div ref={wrapper} className="relative">
      <div className="relative">
        <svg viewBox="0 0 20 20" fill="currentColor" className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none">
          <path fillRule="evenodd" d="M9.69 18.933l.003.001C9.89 19.02 10 19 10 19s.11.02.308-.066l.002-.001.006-.003.018-.008a5.741 5.741 0 00.281-.14c.186-.096.446-.24.757-.433.62-.384 1.445-.966 2.274-1.765C15.302 14.988 17 12.493 17 9A7 7 0 103 9c0 3.492 1.698 5.988 3.355 7.584a13.731 13.731 0 002.273 1.765 11.842 11.842 0 00.976.544l.062.029.018.008.006.003zM10 11.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" clipRule="evenodd" />
        </svg>
        <input
          className="w-full rounded-xl pl-10 pr-4 py-3 text-white text-sm outline-none transition border border-white/10 bg-[#1a1d24] placeholder-white/30 focus:border-[#7C5CBF] focus:ring-2 focus:ring-[#7C5CBF]/30"
          placeholder="Ort suchen *"
          value={query}
          onChange={e => search(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          autoComplete="off"
        />
        {loading && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-[#7C5CBF] border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-50 mt-1 w-full bg-[#1e2128] border border-white/10 rounded-xl overflow-hidden shadow-xl">
          {results.map((r, i) => (
            <button
              key={i}
              onMouseDown={e => { e.preventDefault(); select(r); }}
              className="w-full flex items-start gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-0"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#7C5CBF]">
                <path fillRule="evenodd" d="M8 1.5a4.5 4.5 0 00-4.5 4.5c0 2.89 3.141 6.814 4.208 8.037a.386.386 0 00.584 0C9.359 12.814 12.5 8.89 12.5 6A4.5 4.5 0 008 1.5zM6.5 6a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z" clipRule="evenodd" />
              </svg>
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate">{r.display}</p>
                <p className="text-white/40 text-xs mt-0.5 line-clamp-1">{r.address}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
  address: {
    city?: string;
    town?: string;
    village?: string;
    suburb?: string;
    municipality?: string;
    county?: string;
    state?: string;
  };
}

function shortName(r: NominatimResult): string {
  const a = r.address;
  return a.city ?? a.town ?? a.village ?? a.suburb ?? a.municipality ?? a.county ?? a.state ?? r.display_name.split(',')[0];
}
