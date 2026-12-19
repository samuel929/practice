import { Router } from "express";
import { getTransactions, getTransactionById } from "../services/transactions.js";
import { filtersSchema, idSchema } from "../validation/transactions.js";

export const transactionRouter = Router();

transactionRouter.get("/", async (req, res) => {
  const result = filtersSchema.safeParse(req.query);

  console.log(result)
  if (!result.success) {
    res.status(400).json({ success: false, message: "Invalid filters", errors: result.error.flatten() });
    return;
  }
  const resultPage = await getTransactions(result.data);
  res.json({ success: true, ...resultPage });
});

transactionRouter.get("/:id", async (req, res) => {
  const result = idSchema.safeParse(req.params.id);
  if (!result.success) {
    res.status(400).json({ success: false, message: "Invalid transaction ID" });
    return;
  }
  const transaction = await getTransactionById(result.data);
  if (!transaction) {
    res.status(404).json({ success: false, message: "Transaction not found" });
    return;
  }
  res.json({ success: true, data: transaction });
});
