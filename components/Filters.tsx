'use client';
import { useState, useMemo } from 'react';
import type { NormalizedReview } from '@/lib/types';

export type FiltersState = {
  channel: string;
  category: string;
  minRating: number;
  sort: 'date_desc' | 'date_asc' | 'rating_desc' | 'rating_asc';
  q: string;
};

export default function Filters({
  reviews,
  onChange,
}: {
  reviews: NormalizedReview[];
  onChange: (f: FiltersState) => void;
}) {
  const [state, setState] = useState<FiltersState>({
    channel: '',
    category: '',
    minRating: 0,
    sort: 'date_desc',
    q: '',
  });

  const channels = useMemo(
    () => Array.from(new Set(reviews.map((r) => r.channel).filter(Boolean))),
    [reviews]
  );
  const categories = useMemo(() => {
    const set = new Set<string>();
    reviews.forEach((r) =>
      Object.keys(r.categories ?? {}).forEach((c) => set.add(c))
    );
    return Array.from(set);
  }, [reviews]);

  function update<K extends keyof FiltersState>(k: K, v: FiltersState[K]) {
    const next = { ...state, [k]: v };
    setState(next);
    onChange(next);
  }

  return (
    <div className="grid md:grid-cols-5 gap-3">
      <input
        className="border rounded-lg px-3 py-2"
        placeholder="Search text/author/listing"
        value={state.q}
        onChange={(e) => update('q', e.target.value)}
      />
      <select
        className="border rounded-lg px-3 py-2"
        value={state.channel}
        onChange={(e) => update('channel', e.target.value)}
      >
        <option value="">All channels</option>
        {channels.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        className="border rounded-lg px-3 py-2"
        value={state.category}
        onChange={(e) => update('category', e.target.value)}
      >
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        className="border rounded-lg px-3 py-2"
        value={state.sort}
        onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
          update('sort', e.target.value as FiltersState['sort'])
        }
      >
        <option value="date_desc">Newest</option>
        <option value="date_asc">Oldest</option>
        <option value="rating_desc">Rating ↓</option>
        <option value="rating_asc">Rating ↑</option>
      </select>
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={0}
          max={5}
          step={0.5}
          value={state.minRating}
          onChange={(e) => update('minRating', Number(e.target.value))}
          className="w-full"
        />
        <span className="text-sm text-gray-600 w-20">Min: {state.minRating}</span>
      </div>
    </div>
  );
}
