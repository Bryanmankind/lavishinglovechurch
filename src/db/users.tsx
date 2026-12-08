import { eq } from 'drizzle-orm';
import { db } from './index.ts';
import { users, type UserRow } from './schema.ts';

const DEFAULT_ADMIN_EMAIL = 'shegeemankind@gmail.com';

function resolveConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL).trim().toLowerCase();
}

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName = '',
  emailVerified = false
): Promise<UserRow> {
  const normalizedEmail = email.trim().toLowerCase();
  const safeName = displayName.trim().slice(0, 120);

  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.uid, uid))
      .limit(1);

    let resolvedRole = existing[0]?.role ?? 'member';

    if (resolvedRole !== 'admin') {
      const configuredAdmin = resolveConfiguredAdminEmail();
      if (emailVerified && normalizedEmail && normalizedEmail === configuredAdmin) {
        resolvedRole = 'admin';
      } else if (emailVerified) {
        const existingAdmins = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.role, 'admin'))
          .limit(1);
        if (existingAdmins.length === 0) {
          resolvedRole = 'admin';
        }
      }
    }

    const result = await db
      .insert(users)
      .values({
        uid,
        email: normalizedEmail,
        displayName: safeName,
        role: resolvedRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: normalizedEmail,
          displayName: safeName,
          role: resolvedRole,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error('Database query failed in getOrCreateUser:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function getUserByUid(uid: string): Promise<UserRow | null> {
  try {
    const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database query failed in getUserByUid:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}
