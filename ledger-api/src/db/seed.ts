import { db } from "./index.js";
import { transactions } from "./schema.js";

type Row = typeof transactions.$inferInsert;
type Seed = [string, string, string, Row["status"], string];
const samples: Seed[] = [
  ["Checkers", "Groceries", "2026-12-11", "completed", "-685.90"],
  ["Shell", "Transport", "2026-12-10", "completed", "-450.00"],
  ["Takealot", "Shopping", "2026-12-09", "pending", "-1249.00"],
  ["Woolworths", "Groceries", "2026-12-08", "completed", "-312.50"],
  ["Netflix", "Subscription", "2026-12-07", "failed", "-199.00"],
  ["Salary payment", "Income", "2026-12-01", "completed", "28500.00"],
  ["Pick n Pay", "Groceries", "2026-11-30", "completed", "-389.99"],
  ["Uber", "Transport", "2026-11-29", "completed", "-95.00"],
  ["Dis-Chem", "Health", "2026-11-28", "completed", "-218.50"],
  ["Spotify", "Subscription", "2026-11-27", "completed", "-89.99"],
  ["Checkers", "Groceries", "2026-11-26", "completed", "-510.40"],
  ["Engen", "Transport", "2026-11-25", "completed", "-600.00"],
  ["Takealot", "Shopping", "2026-11-24", "failed", "-345.00"],
  ["Woolworths", "Groceries", "2026-11-23", "completed", "-204.25"],
  ["Electricity", "Utilities", "2026-11-22", "completed", "-500.00"],
  ["Telkom", "Utilities", "2026-11-21", "pending", "-399.00"],
  ["Checkers", "Groceries", "2026-11-20", "completed", "-299.99"],
  ["Shell", "Transport", "2026-11-19", "completed", "-350.00"],
  ["Mr Price", "Shopping", "2026-11-18", "completed", "-249.99"],
  ["Uber", "Transport", "2026-11-17", "failed", "-120.00"],
  ["Refund", "Income", "2026-11-16", "completed", "150.00"],
  ["Pick n Pay", "Groceries", "2026-11-15", "completed", "-467.80"],
  ["Netflix", "Subscription", "2026-11-07", "completed", "-199.00"],
  ["Salary payment", "Income", "2026-11-01", "completed", "28500.00"],
];
const rows: Row[] = samples.map(([merchant, category, date, status, amount], i) => ({
  merchant, category, date, status, amount, reference: `TRX-${10842 - i}`,
}));

try {
  await db.insert(transactions).values(rows).onConflictDoNothing({ target: transactions.reference });
  console.log("Seed complete: 24 sample references ensured.");
} catch (error) {
  console.error("Seed failed", error);
  process.exitCode = 1;
}
