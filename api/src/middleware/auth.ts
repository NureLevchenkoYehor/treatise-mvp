import { jwt } from "hono/jwt";

const secret = process.env["JWT_SECRET"];
if (!secret) throw new Error("Critical error: JWT_SECRET is not defined in environment.");

export const authMiddleware = jwt({
  secret,
  alg: "HS256",
});