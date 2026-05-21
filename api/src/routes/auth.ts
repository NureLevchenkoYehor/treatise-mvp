import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { sign } from "hono/jwt";
import { prisma } from "../db.js";
import { AuthRequestSchema } from "../schemas.js";

const authRouter = new Hono();

const jwtSecret = process.env["JWT_SECRET"];
if (!jwtSecret) {
  throw new Error("Critical error: JWT_SECRET is not defined in environment.");
}

// POST /api/auth/register
authRouter.post("/register", zValidator("json", AuthRequestSchema), async (c) => {
  const { email, password } = c.req.valid("json");

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    c.status(400);
    return c.json({ error: "Email already registered" });
  }

  const passwordHash = await Bun.password.hash(password);

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
    },
  });

  const payload = {
    id: user.id,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24, // Токен діє 24 години
  };

  const token = await sign(payload, jwtSecret, "HS256");

  c.status(201);
  return c.json({
    token,
    user: {
      id: user.id,
      email: user.email,
    },
  });
});

// POST /api/auth/login
authRouter.post("/login", zValidator("json", AuthRequestSchema), async (c) => {
  const { email, password } = c.req.valid("json");

  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    c.status(401);
    return c.json({ error: "Invalid email or password" });
  }

  const isPasswordValid = await Bun.password.verify(password, user.passwordHash);
  if (!isPasswordValid) {
    c.status(401);
    return c.json({ error: "Invalid email or password" });
  }

  const payload = {
    id: user.id,
    email: user.email,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24,
  };

  const token = await sign(payload, jwtSecret, "HS256");

  return c.json({
    token,
    user: {
      id: user.id,
      email: user.email,
    },
  });
});

export { authRouter };