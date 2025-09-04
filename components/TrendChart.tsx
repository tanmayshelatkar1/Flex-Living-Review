'use client';
import type { NormalizedReview } from '@/lib/types';
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function TrendChart({ reviews }: { reviews: NormalizedReview[] }) {
  const bucket = new Map<string, number[]>();
  reviews.forEach(r => {
    const d = new Date(r.publishedAt);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    const arr = bucket.get(key) ?? [];
    if (typeof r.rating === 'number') arr.push(r.rating);
    bucket.set(key, arr);
  });

  const data = Array.from(bucket.entries())
    .map(([month, arr]) => ({
      month,
      avg: arr.length ? (arr.reduce((a,b)=>a+b,0)/arr.length) : null
    }))
    .sort((a,b) => a.month.localeCompare(b.month));

  return (
    <div className="h-56 rounded-2xl border bg-white p-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month"/>
          <YAxis domain={[0,5]} />
          <Tooltip />
          <Line type="monotone" dataKey="avg" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
