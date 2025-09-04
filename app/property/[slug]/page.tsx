import { NormalizedReview } from '@/lib/types';

async function getReviews(slug: string): Promise<NormalizedReview[]> {
  const base = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  const res = await fetch(`${base}/api/reviews/hostaway`, { cache: 'no-store' });
  const data = await res.json();
  return (data.reviews as NormalizedReview[]).filter(r =>
    (r.listingId === slug || r.listingName === slug) && r.approved
  );
}

export default async function PropertyPage({ params }: { params: { slug: string } }) {
  const reviews = await getReviews(params.slug);

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Property: {decodeURIComponent(params.slug)}</h1>

      {reviews.length === 0 && (
        <p className="text-gray-600">No approved reviews yet for this property.</p>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        {reviews.map(r => (
          <div key={r.id} className="rounded-2xl border p-4 bg-white shadow-sm">
            <div className="flex items-center justify-between">
              <div className="font-semibold">{r.author}</div>
              <div className="text-sm text-gray-500">
                {new Date(r.publishedAt).toLocaleDateString()}
              </div>
            </div>
            <div className="text-sm text-gray-600">{r.channel}</div>
            {r.rating != null && (
              <div className="text-yellow-700 font-semibold mt-1">{r.rating} ★</div>
            )}
            <p className="mt-2">{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
