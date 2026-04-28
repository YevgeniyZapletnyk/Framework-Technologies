import {
  boolean,
  int,
  mysqlEnum,
  mysqlTable,
  varchar,
} from 'drizzle-orm/mysql-core';

const items = mysqlTable('items', {
  id: int('id').autoincrement().primaryKey().notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  done: boolean('done').notNull().default(false),
  priority: mysqlEnum('priority', ['low', 'medium', 'high'])
    .notNull()
    .default('low'),
  dueDate: varchar('dueDate', { length: 32 }).notNull().default(''),
  image: varchar('image', { length: 255 }),
});

export { items };
