'use client';
import type { NormalizedReview } from '@/lib/types';

export default function ReviewCard({ r, onToggle }: {
  r: NormalizedReview;
  onToggle?: (id: string, approved: boolean) => void;
}) {
  return (
    <div className="rounded-2xl border p-4 shadow-sm bg-white flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="font-semibold">{r.author}</div>
        <div className="text-sm text-gray-500">{new Date(r.publishedAt).toLocaleDateString()}</div>
      </div>
      <div className="text-sm text-gray-600">{r.listingName} • {r.channel}</div>
      {r.rating != null && <div className="text-yellow-700 font-semibold">{r.rating} ★</div>}
      <p className="text-gray-800">{r.text}</p>

      <div className="flex items-center gap-3 mt-2">
        <button
          className={`px-3 py-1 rounded-full text-sm ${r.approved ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
          onClick={async () => {
            if (!onToggle) return;
            const next = !r.approved;
            await fetch('/api/reviews/approve', {
              method: 'POST',
              headers: {'Content-Type':'application/json'},
              body: JSON.stringify({ id: r.id, approved: next })
            });
            onToggle(r.id, next);
          }}
        >
          {r.approved ? 'Approved' : 'Approve for website'}
        </button>
      </div>
    </div>
  );
}
