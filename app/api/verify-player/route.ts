import { NextRequest, NextResponse } from 'next/server';

// Regions to try in order (covers most Free Fire players worldwide)
const REGIONS = ['IND', 'BD', 'SG', 'ID', 'BR', 'PK'];

export async function GET(req: NextRequest) {
  const uid = req.nextUrl.searchParams.get('uid')?.trim();

  if (!uid || !/^\d{6,15}$/.test(uid)) {
    return NextResponse.json({ valid: false, reason: 'invalid_format' }, { status: 400 });
  }

  const apiKey = process.env.FF_API_KEY;

  // ── No API key configured → skip remote check, accept format-valid IDs ──
  if (!apiKey) {
    return NextResponse.json({ valid: true, skipped: true });
  }

  // ── Try each region until we get a hit ──
  for (const region of REGIONS) {
    try {
      const url = `https://api.gameskinbo.com/ff-info/get?uid=${uid}&region=${region}`;
      const res = await fetch(url, {
        headers: { 'x-api-key': apiKey },
        signal: AbortSignal.timeout(5000),
      });

      if (res.status === 402) continue; // UID not found in this region
      if (res.status === 429) {
        // Rate-limited → allow the user through (fail open)
        return NextResponse.json({ valid: true, skipped: true });
      }
      if (!res.ok) continue;

      const data = await res.json() as { AccountInfo?: { AccountName?: string } };
      if (data?.AccountInfo?.AccountName) {
        return NextResponse.json({
          valid: true,
          name: data.AccountInfo.AccountName,
          region,
        });
      }
    } catch {
      // Timeout or network error for this region → try next
    }
  }

  // Not found in any region
  return NextResponse.json({ valid: false, reason: 'not_found' });
}
