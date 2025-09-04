import { NextResponse } from 'next/server';

export async function GET() {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!key || !placeId) {
    return NextResponse.json(
      { ok: false, error: 'GOOGLE_MAPS_API_KEY or GOOGLE_PLACE_ID not set' },
      { status: 400 }
    );
  }

  // Google Places Details API — returns up to 5 reviews
  const url =
    `https://maps.googleapis.com/maps/api/place/details/json` +
    `?place_id=${encodeURIComponent(placeId)}` +
    `&fields=rating,reviews,user_ratings_total,url,name` +
    `&key=${encodeURIComponent(key)}`;

  try {
    const res = await fetch(url, { cache: 'no-store' });
    const json = await res.json();

    const placeName = json?.result?.name ?? 'Google Place';
    const attributionUrl = json?.result?.url ?? null;

    const reviews = (json?.result?.reviews ?? []).map((g: any) => {
      // Normalize to our frontend shape
      const published = typeof g.time === 'number'
        ? new Date(g.time * 1000).toISOString()
        : new Date().toISOString();

      return {
        id: `google:${g.time}`,             // unique enough for demo purposes
        source: 'google',
        channel: 'google',
        listingId: null,
        listingName: placeName,
        author: g.author_name ?? 'Google User',
        text: g.text ?? '',
        publishedAt: published,
        rating: typeof g.rating === 'number' ? g.rating : null,  // already 0–5
        originalRating: typeof g.rating === 'number' ? g.rating : null,
        categories: undefined,
        type: 'google',
        status: 'published',
        approved: false,                    // manager can approve in dashboard
      };
    });

    return NextResponse.json({
      ok: true,
      count: reviews.length,
      reviews,
      attributionUrl,
      user_ratings_total: json?.result?.user_ratings_total ?? 0,
      placeName,
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: 'fetch_failed' }, { status: 502 });
  }
}
