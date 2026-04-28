import { Readable } from 'node:stream';
import { asc, eq, sql } from 'drizzle-orm';
import { items } from '#db/schema';
import { applyModelDefaults } from '#utils/model';

function mapRowToItem(row) {
  if (!row) {
    return null;
  }

  return applyModelDefaults({
    id: row.id,
    title: row.title,
    done: Boolean(row.done),
    priority: row.priority,
    dueDate: row.dueDate ?? '',
    image: row.image,
  });
}

function createTaskRepository(db) {
  async function findAll() {
    const rows = await db.select().from(items).orderBy(asc(items.id));

    return rows.map(mapRowToItem);
  }

  async function findById(id) {
    const rows = await db.select().from(items).where(eq(items.id, id)).limit(1);

    return mapRowToItem(rows[0] ?? null);
  }

  async function create(data) {
    const item = applyModelDefaults(data);
    const [createdItem] = await db
      .insert(items)
      .values({
        title: item.title,
        done: item.done,
        priority: item.priority,
        dueDate: item.dueDate,
        image: item.image,
      })
      .$returningId();

    return findById(createdItem.id);
  }

  async function update(id, updates) {
    const current = await findById(id);

    if (!current) {
      return null;
    }

    const updatedItem = applyModelDefaults({
      ...current,
      ...updates,
      id: current.id,
    });

    await db
      .update(items)
      .set({
        title: updatedItem.title,
        done: updatedItem.done,
        priority: updatedItem.priority,
        dueDate: updatedItem.dueDate,
        image: updatedItem.image,
      })
      .where(eq(items.id, id));

    return updatedItem;
  }

  async function remove(id) {
    const result = await db.delete(items).where(eq(items.id, id));
    const affectedRows = Array.isArray(result)
      ? (result[0]?.affectedRows ?? 0)
      : (result.affectedRows ?? 0);

    return affectedRows > 0;
  }

  function streamAll(priority) {
    async function* readItems() {
      const rows = priority
        ? await db
            .select()
            .from(items)
            .where(sql`LOWER(${items.priority}) = LOWER(${String(priority)})`)
            .orderBy(asc(items.id))
        : await db.select().from(items).orderBy(asc(items.id));

      for (const row of rows) {
        yield mapRowToItem(row);
      }
    }

    return Readable.from(readItems(), { objectMode: true });
  }

  function streamByPriority(priority) {
    return streamAll(priority);
  }

  return {
    findAll,
    findById,
    create,
    update,
    remove,
    streamAll,
    streamByPriority,
  };
}

export { createTaskRepository };
