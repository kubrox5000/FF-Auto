import { getAdminPasswordFromDb } from '@/lib/settings-db';

/** Returns true if username + password match stored credentials */
export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  const adminUsername = (process.env.ADMIN_USERNAME || 'admin').replace(/^["']|["']$/g, '').trim();

  if (username !== adminUsername) return false;

  const storedPassword = await getAdminPasswordFromDb();
  return password === storedPassword;
}
