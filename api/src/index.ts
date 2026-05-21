import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { authRouter } from "./routes/auth.js";
import { essaysRouter } from "./routes/essays.js";
import { analyticsRouter } from "./routes/analytics.js";

const app = new Hono();

app.use("*", logger());

app.use(
  "*",
  cors({
    origin: "http://localhost:5173",
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
    credentials: true,
  })
);

app.route("/api/auth", authRouter);
app.route("/api/essays", essaysRouter);
app.route("/api/analytics", analyticsRouter);

app.get("/health", (c) => c.json({ status: "ok", timestamp: new Date().toISOString() }));

const port = process.env["PORT"] ? parseInt(process.env["PORT"]) : 3000;

export default {
  port,
  fetch: app.fetch,
};