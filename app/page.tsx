'use client';
import { useEffect, useMemo, useState } from 'react';
import Filters, { FiltersState } from '@/components/Filters';
import ReviewCard from '@/components/ReviewCard';
import TrendChart from '@/components/TrendChart';
import PropertyCard from '@/components/PropertyCard';
import type { NormalizedReview } from '@/lib/types';

export default function Page() {
  const [data, setData] = useState<NormalizedReview[]>([]);
  const [filtered, setFiltered] = useState<NormalizedReview[]>([]);

  useEffect(() => {
    (async () => {
      const res = await fetch('/api/reviews/hostaway', { cache: 'no-store' });
      const json = await res.json();
      setData(json.reviews);
      setFiltered(json.reviews);
    })();
  }, []);

  const properties = useMemo(() => {
    const map = new Map<string, NormalizedReview[]>();
    data.forEach(r => {
      const key = r.listingId || r.listingName;
      const arr = map.get(key) ?? [];
      arr.push(r); map.set(key, arr);
    });
    return Array.from(map.entries()).map(([key, arr]) => {
      const ratings = arr.map(a => a.rating).filter((x): x is number => x != null);
      const avg = ratings.length ? ratings.reduce((a,b)=>a+b,0)/ratings.length : null;
      return { key, name: arr[0]?.listingName || key, avg, count: arr.length };
    });
  }, [data]);

  function applyFilters(f: FiltersState) {
    const out = data
      .filter(r => {
        if (f.channel && r.channel !== f.channel) return false;
        if (f.category && !(r.categories && r.categories[f.category] != null)) return false;
        if (f.minRating && (r.rating ?? 0) < f.minRating) return false;
        const needle = f.q.toLowerCase();
        if (needle) {
          const hay = `${r.text} ${r.author} ${r.listingName}`.toLowerCase();
          if (!hay.includes(needle)) return false;
        }
        return true;
      })
      .sort((a,b) => {
        switch (f.sort) {
          case 'date_asc': return a.publishedAt.localeCompare(b.publishedAt);
          case 'date_desc': return b.publishedAt.localeCompare(a.publishedAt);
          case 'rating_asc': return (a.rating ?? -1) - (b.rating ?? -1);
          case 'rating_desc': return (b.rating ?? -1) - (a.rating ?? -1);
          default: return 0;
        }
      });
    setFiltered(out);
  }

  function onToggle(id: string, approved: boolean) {
    setData(prev => prev.map(r => r.id === id ? { ...r, approved } : r));
    setFiltered(prev => prev.map(r => r.id === id ? { ...r, approved } : r));
  }

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Flex Living · Reviews Dashboard</h1>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Filters</h2>
        <Filters reviews={data} onChange={applyFilters}/>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Trends</h2>
        <TrendChart reviews={filtered}/>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Properties</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {properties.map(p =>
            <PropertyCard key={p.key} slug={p.key} name={p.name} avg={p.avg} count={p.count}/>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Reviews ({filtered.length})</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map(r => (
            <ReviewCard key={r.id} r={r} onToggle={onToggle}/>
          ))}
        </div>
      </section>
    </div>
  );
}
