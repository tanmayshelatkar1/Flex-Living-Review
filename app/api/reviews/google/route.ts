// app/api/google/route.ts  (or app/api/reviews/google/route.ts if you prefer that URL)
import { NextResponse } from 'next/server';

type GoogleReview = {
  author_name?: string;
  rating?: number;
  text?: string;
  time?: number; // unix seconds
};

type GoogleDetailsResult = {
  name?: string;
  url?: string;
  user_ratings_total?: number;
  reviews?: GoogleReview[];
};

type GoogleDetailsResponse = {
  result?: GoogleDetailsResult;
  status?: string;
};

export async function GET() {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!key || !placeId) {
    return NextResponse.json(
      { ok: false, error: 'GOOGLE_MAPS_API_KEY or GOOGLE_PLACE_ID not set' },
      { status: 400 }
    );
  }

  const url =
    `https://maps.googleapis.com/maps/api/place/details/json` +
    `?place_id=${encodeURIComponent(placeId)}` +
    `&fields=rating,reviews,user_ratings_total,url,name` +
    `&key=${encodeURIComponent(key)}`;

  try {
    const res = await fetch(url, { cache: 'no-store' });
    const json = (await res.json()) as GoogleDetailsResponse;

    const placeName = json.result?.name ?? 'Google Place';
    const attributionUrl = json.result?.url ?? null;

    const reviews = (json.result?.reviews ?? []).map((g: GoogleReview) => {
      const published =
        typeof g.time === 'number'
          ? new Date(g.time * 1000).toISOString()
          : new Date().toISOString();

      return {
        id: `google:${g.time ?? Math.random().toString(36).slice(2)}`,
        source: 'google' as const,
        channel: 'google',
        listingId: null,
        listingName: placeName,
        author: g.author_name ?? 'Google User',
        text: g.text ?? '',
        publishedAt: published,
        rating: typeof g.rating === 'number' ? g.rating : null,
        originalRating: typeof g.rating === 'number' ? g.rating : null,
        categories: undefined as undefined,
        type: 'google' as const,
        status: 'published',
        approved: false,
      };
    });

    return NextResponse.json({
      ok: true,
      count: reviews.length,
      reviews,
      attributionUrl,
      user_ratings_total: json.result?.user_ratings_total ?? 0,
      placeName,
    });
  } catch (error) {
    // Optionally log error for debugging:
    // console.error('Google API error', error);
    return NextResponse.json({ ok: false, error: 'fetch_failed' }, { status: 502 });
  }
}
