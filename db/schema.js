import {
  boolean,
  int,
  mysqlEnum,
  mysqlTable,
  uniqueIndex,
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

const users = mysqlTable(
  'users',
  {
    id: int('id').autoincrement().primaryKey().notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    password: varchar('password', { length: 255 }).notNull(),
  },
  (table) => ({
    emailUniqueIdx: uniqueIndex('users_email_unique').on(table.email),
  }),
);

export { items, users };
