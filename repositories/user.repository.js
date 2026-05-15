import { eq } from 'drizzle-orm';
import { users } from '#db/schema';

function mapRowToUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    password: row.password,
  };
}

function createUserRepository(db) {
  async function findById(id) {
    const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return mapRowToUser(rows[0] ?? null);
  }

  async function findByEmail(email) {
    const rows = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return mapRowToUser(rows[0] ?? null);
  }

  async function create(data) {
    const [createdUser] = await db
      .insert(users)
      .values({
        email: data.email,
        password: data.password,
      })
      .$returningId();

    return findById(createdUser.id);
  }

  return {
    findById,
    findByEmail,
    create,
  };
}

export { createUserRepository };
