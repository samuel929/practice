import { pgTable, pgEnum, serial, varchar, date, numeric, index } from "drizzle-orm/pg-core";

export const transactionStatus = pgEnum("transaction_status", [
  "completed", "pending", "failed",
]);

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  merchant: varchar("merchant", { length: 150 }).notNull(),
  category: varchar("category", { length: 100 }).notNull(),
  date: date("date", { mode: "string" }).notNull(),
  reference: varchar("reference", { length: 50 }).notNull().unique(),
  status: transactionStatus("status").notNull(),
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
}, (table) => [
  index("transactions_date_id_idx").on(table.date, table.id),
  index("transactions_status_date_idx").on(table.status, table.date),
]);

export type Transaction = typeof transactions.$inferSelect;
