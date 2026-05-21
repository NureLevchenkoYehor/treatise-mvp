import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { prisma } from "../db.js";
import { authMiddleware } from "../middleware/auth.js";
import { CreateEssayRequestSchema, RequestReviewParamSchema } from "../schemas.js";
import type { AppBindings } from "../types.js";

const essaysRouter = new Hono<AppBindings>();

essaysRouter.use("/*", authMiddleware);

// GET /api/essays
essaysRouter.get("/", async (c) => {
  const payload = c.get("jwtPayload");

  const essays = await prisma.essay.findMany({
    where: { userId: payload.id },
    select: {
      id: true,
      title: true,
      status: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return c.json(essays);
});

// GET /api/essays/:id
essaysRouter.get("/:id", zValidator("param", RequestReviewParamSchema), async (c) => {
  const payload = c.get("jwtPayload");
  const { id } = c.req.valid("param");

  const essay = await prisma.essay.findUnique({
    where: { id },
    include: { review: true },
  });

  if (!essay || essay.userId !== payload.id) {
    c.status(404);
    return c.json({ error: "Essay not found" });
  }

  return c.json(essay);
});

// POST /api/essays
essaysRouter.post("/", zValidator("json", CreateEssayRequestSchema), async (c) => {
  const payload = c.get("jwtPayload");
  const { title, content } = c.req.valid("json");

  const essay = await prisma.$transaction(async (tx) => {
    const createdEssay = await tx.essay.create({
      data: {
        title,
        content,
        status: "DRAFT",
        userId: payload.id,
      },
    });

    await tx.analyticsEvent.create({
      data: {
        eventType: "essay_created",
        payload: JSON.stringify({ userId: payload.id, essayId: createdEssay.id }),
      },
    });

    return createdEssay;
  });

  c.status(201);
  return c.json(essay);
});

// POST /api/essays/:id/review
essaysRouter.post("/:id/review", zValidator("param", RequestReviewParamSchema), async (c) => {
  const payload = c.get("jwtPayload");
  const { id } = c.req.valid("param");

  const essay = await prisma.essay.findUnique({
    where: { id },
  });

  if (!essay || essay.userId !== payload.id) {
    c.status(404);
    return c.json({ error: "Essay not found" });
  }

  if (essay.status !== "DRAFT") {
    c.status(400);
    return c.json({ error: "Review can only be requested for DRAFT essays" });
  }

  const updatedEssay = await prisma.$transaction(async (tx) => {
    const updated = await tx.essay.update({
      where: { id },
      data: { status: "PENDING_REVIEW" },
    });

    await tx.analyticsEvent.create({
      data: {
        eventType: "review_requested",
        payload: JSON.stringify({ userId: payload.id, essayId: id }),
      },
    });

    return updated;
  });

  return c.json(updatedEssay);
});

export { essaysRouter };