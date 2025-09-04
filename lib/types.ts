export type HostawayCategory = { category: string; rating: number };

export type HostawayReview = {
  id: number | string;
  type: 'host-to-guest' | 'guest-to-host';
  status: string;
  rating: number | null;
  publicReview: string | null;
  reviewCategory?: HostawayCategory[];
  submittedAt: string;            // "YYYY-MM-DD HH:mm:ss"
  guestName?: string | null;
  listingName?: string | null;
  listingId?: number | string | null;
  channel?: string | null;
};

export type NormalizedReview = {
  id: string;                     // "hostaway:<id>"
  source: 'hostaway' | 'google';
  channel: string;                // 'airbnb' | 'booking' | 'hostaway' | ...
  listingId: string | null;
  listingName: string;
  author: string;
  text: string;
  publishedAt: string;            // ISO 8601
  rating: number | null;          // 0–5
  originalRating?: number | null; // original 0–10 if present
  categories?: Record<string, number>;
  type: 'guest-to-host' | 'host-to-guest' | 'google';
  status?: string;
  approved: boolean;
};
