import { HostawayReview, NormalizedReview } from './types';

const toISO = (dt: string) => new Date(dt.replace(' ', 'T')).toISOString();
const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const tenToFive = (x: number) => Math.round((x / 2) * 10) / 10; // one decimal

export function normalizeHostaway(
  items: HostawayReview[],
  approvals: Record<string, boolean>
): NormalizedReview[] {
  return items.map((r: HostawayReview): NormalizedReview => {
    const baseId = String(r.id);
    const id = `hostaway:${baseId}`;

    let rating: number | null = null;
    let originalRating: number | null = r.rating ?? null;

    if (r.rating != null) {
      // assume Hostaway gives 0–10 → convert to 0–5
      rating = tenToFive(r.rating);
    } else if (r.reviewCategory && r.reviewCategory.length > 0) {
      const avg10 = avg(r.reviewCategory.map((c) => c.rating ?? 0));
      rating = tenToFive(avg10);
      originalRating = avg10;
    }

    const categories =
      r.reviewCategory && r.reviewCategory.length > 0
        ? Object.fromEntries(r.reviewCategory.map((c) => [c.category, c.rating]))
        : undefined;

    return {
      id,
      source: 'hostaway',
      channel: r.channel ?? 'hostaway',
      listingId: r.listingId ? String(r.listingId) : null,
      listingName: r.listingName ?? 'Unknown Listing',
      author: r.guestName ?? 'Guest',
      text: r.publicReview ?? '',
      publishedAt: toISO(r.submittedAt),
      rating,
      originalRating,
      categories,
      type: r.type,
      status: r.status,
      approved: Boolean(approvals[id]),
    };
  });
}
