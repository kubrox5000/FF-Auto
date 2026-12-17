import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { getTokenFromRequest } from '@/lib/auth/cookies';
import { getAdminPasswordFromDb, setAdminPasswordInDb } from '@/lib/settings-db';

/** Used by lib/auth/credentials.ts — now reads from DB */
export async function getAdminPassword(): Promise<string> {
  return getAdminPasswordFromDb();
}

export async function POST(req: NextRequest) {
  // verify JWT
  const token = getTokenFromRequest(req);
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const payload = await verifyToken(token);
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { currentPassword, newPassword } = await req.json() as {
    currentPassword: string;
    newPassword: string;
  };

  if (!currentPassword || !newPassword)
    return NextResponse.json({ error: 'جميع الحقول مطلوبة' }, { status: 400 });

  if (newPassword.length < 6)
    return NextResponse.json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' }, { status: 400 });

  const stored = await getAdminPasswordFromDb();
  if (currentPassword !== stored)
    return NextResponse.json({ error: 'كلمة المرور الحالية غير صحيحة' }, { status: 400 });

  await setAdminPasswordInDb(newPassword);
  return NextResponse.json({ success: true });
}
