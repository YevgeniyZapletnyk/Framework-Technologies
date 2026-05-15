import { eq } from 'drizzle-orm';
import { users } from '#db/schema';

function sanitizeUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
  };
}

function createUserRepository(db) {
  async function findByEmail(email) {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return rows[0] ?? null;
  }

  async function findPublicById(id) {
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return sanitizeUser(rows[0] ?? null);
  }

  async function createUser({ email, password }) {
    const [createdUser] = await db
      .insert(users)
      .values({
        email,
        password,
      })
      .$returningId();

    return findPublicById(createdUser.id);
  }

  return {
    findByEmail,
    findPublicById,
    createUser,
  };
}

export { createUserRepository };
