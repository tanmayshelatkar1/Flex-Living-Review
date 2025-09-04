import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { normalizeHostaway } from '@/lib/normalize';
import { HostawayReview } from '@/lib/types';

const approvalsPath = path.join(process.cwd(), 'data', 'approved.json');
const mockPath = path.join(process.cwd(), 'data', 'mockReviews.json');

async function readApprovals(): Promise<Record<string, boolean>> {
  try {
    const raw = await fs.readFile(approvalsPath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function GET() {
  const approvals = await readApprovals();

  // Attempt live Hostaway fetch if env present; sandbox likely empty -> fallback
  let items: HostawayReview[] = [];

  const base = process.env.HOSTAWAY_BASE_URL;
  const accountId = process.env.HOSTAWAY_ACCOUNT_ID;
  const apiKey = process.env.HOSTAWAY_API_KEY;

  if (base && accountId && apiKey) {
    try {
      const url = `${base}/v1/reviews?accountId=${encodeURIComponent(accountId)}`;
      const res = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        cache: 'no-store'
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.result) && data.result.length) {
          items = data.result as HostawayReview[];
        }
      }
    } catch {
      // ignore and fallback
    }
  }

  if (!items.length) {
    const raw = await fs.readFile(mockPath, 'utf8');
    items = JSON.parse(raw) as HostawayReview[];
  }

  const normalized = normalizeHostaway(items, approvals);

  return NextResponse.json({
    ok: true,
    count: normalized.length,
    reviews: normalized
  });
}
