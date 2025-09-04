import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';

const approvalsPath = path.join(process.cwd(), 'data', 'approved.json');

async function readApprovals(): Promise<Record<string, boolean>> {
  try {
    const raw = await fs.readFile(approvalsPath, 'utf8');
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function POST(req: Request) {
  try {
    const { id, approved } = await req.json();
    if (typeof id !== 'string' || typeof approved !== 'boolean') {
      return NextResponse.json({ ok: false, error: 'Bad body' }, { status: 400 });
    }
    const approvals = await readApprovals();
    approvals[id] = approved;
    await fs.writeFile(approvalsPath, JSON.stringify(approvals, null, 2), 'utf8');
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 });
  }
}
