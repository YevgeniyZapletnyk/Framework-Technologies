import { Readable } from 'node:stream';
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
    const [rows] = await db.query(
      'SELECT id, title, done, priority, dueDate, image FROM items ORDER BY id ASC',
    );

    return rows.map(mapRowToItem);
  }

  async function findById(id) {
    const [rows] = await db.query(
      'SELECT id, title, done, priority, dueDate, image FROM items WHERE id = ? LIMIT 1',
      [id],
    );

    return mapRowToItem(rows[0] ?? null);
  }

  async function create(data) {
    const item = applyModelDefaults(data);
    const [result] = await db.query(
      'INSERT INTO items (title, done, priority, dueDate, image) VALUES (?, ?, ?, ?, ?)',
      [item.title, item.done, item.priority, item.dueDate, item.image],
    );

    return findById(result.insertId);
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

    await db.query(
      'UPDATE items SET title = ?, done = ?, priority = ?, dueDate = ?, image = ? WHERE id = ?',
      [
        updatedItem.title,
        updatedItem.done,
        updatedItem.priority,
        updatedItem.dueDate,
        updatedItem.image,
        id,
      ],
    );

    return updatedItem;
  }

  async function remove(id) {
    const [result] = await db.query('DELETE FROM items WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  function streamAll(priority) {
    async function* readItems() {
      const query = priority
        ? 'SELECT id, title, done, priority, dueDate, image FROM items WHERE LOWER(priority) = LOWER(?) ORDER BY id ASC'
        : 'SELECT id, title, done, priority, dueDate, image FROM items ORDER BY id ASC';
      const params = priority ? [String(priority)] : [];
      const [rows] = await db.query(query, params);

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
