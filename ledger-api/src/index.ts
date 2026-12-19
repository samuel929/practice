import "dotenv/config";
import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import { transactionRouter } from "./routes/transactions.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.disable("x-powered-by");
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }));
app.use(express.json({ limit: "100kb" }));
app.get("/health", (_req, res) => { res.json({ success: true, status: "ok" }); });
app.use("/transactions", transactionRouter);
app.use((_req, res) => { res.status(404).json({ success: false, message: "Route not found" }); });

const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) { next(error); return; }
  if (error instanceof SyntaxError && "status" in error && error.status === 400) {
    res.status(400).json({ success: false, message: "Invalid JSON" });
    return;
  }
  console.error("API error", error);
  res.status(500).json({ success: false, message: "Internal server error" });
};
app.use(errorHandler);

// Local development only. Add authentication and account-level authorization before deployment.
app.listen(port, "127.0.0.1", () => console.log(`Ledger API running at http://localhost:${port}`));
