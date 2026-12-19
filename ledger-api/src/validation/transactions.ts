import { z } from "zod";

const positiveInteger = z.string().regex(/^[1-9]\d*$/).transform(Number)
  .pipe(z.number().int().safe().positive());

export const filtersSchema = z.object({
  merchant: z.string().trim().max(150).optional(),
  from: z.string().date().optional(),
  to: z.string().date().optional(),
  status: z.enum(["all", "completed", "pending", "failed"]).default("all"),
  page: positiveInteger.pipe(z.number().max(1_000_000)).optional().transform(v => v ?? 1),
  limit: positiveInteger.pipe(z.number().max(100)).optional().transform(v => v ?? 6),
}).refine(({ from, to }) => !from || !to || from <= to, {
  message: "Start date must not be after end date", path: ["to"],
});

export const idSchema = positiveInteger.pipe(z.number().max(2147483647));
export type TransactionFilters = z.output<typeof filtersSchema>;
