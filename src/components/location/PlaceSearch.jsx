import { useEffect, useId, useRef, useState } from 'react';
import { Loader2, MapPin, Route, Search } from 'lucide-react';
import { searchKnownPlaces, searchPlaces } from '@/services/places';
import { cn } from '@/lib/utils';

/**
 * Search box for any place in India. Results appear as you type.
 * `includeKnown` also lists the monitored roads and stations that match.
 */
export function PlaceSearch({ onSelect, placeholder = 'Search any city, town or village in India', includeKnown = false, autoFocus = false, id, className }) {
  const autoId = useId();
  const inputId = id ?? `place-search-${autoId}`;
  const listId = `${inputId}-results`;
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [active, setActive] = useState(0);
  const latest = useRef(0);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      setError('');
      return undefined;
    }
    const ticket = ++latest.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      const known = includeKnown ? searchKnownPlaces(q) : [];
      try {
        const found = await searchPlaces(q);
        if (ticket !== latest.current) return;
        setResults([...known, ...found]);
        setActive(0);
        if (!known.length && !found.length) setError(`No place in India matches “${q}”. Check the spelling.`);
      } catch {
        if (ticket !== latest.current) return;
        setResults(known);
        setError(known.length ? '' : 'Place search is unavailable. Check your connection and try again.');
      } finally {
        if (ticket === latest.current) setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, includeKnown]);

  const choose = (place) => {
    onSelect(place);
    setQuery('');
    setResults([]);
  };

  const onKeyDown = (e) => {
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[active]);
    }
  };

  return (
    <div className={cn('relative', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-3" />
      <label htmlFor={inputId} className="sr-only">Search places in India</label>
      <input
        id={inputId}
        role="combobox"
        aria-expanded={results.length > 0}
        aria-controls={listId}
        aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
        autoComplete="off"
        autoFocus={autoFocus}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className="h-9 w-full rounded-md border border-line bg-canvas pr-8 pl-8 text-sm text-fg placeholder:text-fg-3 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 focus-visible:outline-none"
      />
      {loading && <Loader2 className="absolute top-1/2 right-2.5 size-4 -translate-y-1/2 animate-spin text-fg-3" />}

      {results.length > 0 && (
        <ul id={listId} role="listbox" className="mt-1 max-h-64 overflow-y-auto rounded-md border border-line bg-card py-1">
          {results.map((place, i) => {
            const Icon = place.known ? Route : MapPin;
            return (
              <li
                key={place.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(place);
                }}
                className={cn('flex cursor-pointer items-start gap-2 px-3 py-2', i === active && 'bg-elevated')}
              >
                <Icon className={cn('mt-0.5 size-4 shrink-0', place.known ? 'text-teal' : 'text-fg-3')} />
                <span className="min-w-0">
                  <span className="block truncate text-sm text-fg">{place.name}</span>
                  <span className="block truncate text-2xs text-fg-3">
                    {place.known ? `Monitored location · ${place.area}` : place.area}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {error && <p className="mt-1.5 text-xs text-fg-3">{error}</p>}
    </div>
  );
}
