import { sqliteTable, text, primaryKey } from 'drizzle-orm/sqlite-core'

export const entries = sqliteTable('planner_entries', {
  owner:text('owner').notNull(),
  key:text('key').notNull(),
  payload:text('payload').notNull()
}, table => [primaryKey({ columns: [table.owner, table.key] })])
