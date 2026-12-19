import { and, count, desc, eq, gte, ilike, lte, type SQL } from "drizzle-orm";
import { db } from "../db/index.js";
import { transactions } from "../db/schema.js";
import type { TransactionFilters } from "../validation/transactions.js";

export async function getTransactions(filters: TransactionFilters) {
  const { merchant, from, to, status, page, limit } = filters;
  const conditions: SQL[] = [];

  if (merchant) {
    // Treat LIKE wildcard characters as literal user input.
    const escaped = merchant.replace(/[\\%_]/g, "\\$&");
    conditions.push(ilike(transactions.merchant, `%${escaped}%`));
  }
  if (from) conditions.push(gte(transactions.date, from));
  if (to) conditions.push(lte(transactions.date, to));
  if (status !== "all") conditions.push(eq(transactions.status, status));

  const where = and(...conditions);
  const [data, totals] = await Promise.all([
    db.select().from(transactions).where(where)
      .orderBy(desc(transactions.date), desc(transactions.id))
      .limit(limit).offset((page - 1) * limit),
    db.select({ total: count() }).from(transactions).where(where),
  ]);

  const total = totals[0]?.total ?? 0;
  const totalPages = Math.ceil(total / limit);
  return {
    data,
    pagination: {
      page, limit, total, totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: total > 0 && page > 1,
      showingFrom: data.length ? (page - 1) * limit + 1 : 0,
      showingTo: data.length ? (page - 1) * limit + data.length : 0,
    },
  };
}

export async function getTransactionById(id: number) {
  const [transaction] = await db.select().from(transactions)
    .where(eq(transactions.id, id)).limit(1);
  return transaction;
}
