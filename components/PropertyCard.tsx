import Link from 'next/link';

export default function PropertyCard({ slug, name, avg, count }:{
  slug: string; name: string; avg: number | null; count: number;
}) {
  return (
    <Link href={`/property/${encodeURIComponent(slug)}`}
      className="block rounded-2xl border p-4 hover:shadow-md bg-white">
      <div className="font-semibold">{name}</div>
      <div className="text-sm text-gray-600">{count} reviews</div>
      {avg != null && <div className="text-yellow-700 mt-1">{avg.toFixed(1)} ★</div>}
    </Link>
  );
}
