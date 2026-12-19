import { AQI_BANDS, aqiBand } from '@/lib/aqi';

/** Large AQI readout with the six NAQI bands and a marker at the current value. */
export function AqiIndicator({ aqi }) {
  const band = aqiBand(aqi);
  const pct = Math.min(aqi / 500, 1) * 100;
  return (
    <div>
      <div className="flex items-end gap-4">
        <p className="text-6xl leading-none font-medium tracking-tight tabular-nums">{aqi}</p>
        <div className="pb-1">
          <p className="text-lg font-medium" style={{ color: band.color }}>{band.label}</p>
          <p className="text-xs text-fg-3">Indian National AQI, 0 to 500</p>
        </div>
      </div>
      <div className="relative mt-6">
        <div className="flex gap-0.5">
          {AQI_BANDS.map((b) => (
            <div key={b.id} style={{ flexGrow: b.max - b.min + 1 }} className="min-w-0">
              <div className="h-2 rounded-sm" style={{ background: b.color, opacity: b.id === band.id ? 1 : 0.35 }} />
              <p className={`mt-1.5 truncate text-2xs ${b.id === band.id ? 'text-fg' : 'text-fg-3'}`}>{b.label}</p>
            </div>
          ))}
        </div>
        <span className="absolute -top-1.5 h-5 w-1 -translate-x-1/2 rounded-full border-2 border-card bg-fg" style={{ left: `${pct}%` }} aria-hidden />
      </div>
    </div>
  );
}
