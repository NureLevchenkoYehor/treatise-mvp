import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { prisma } from "../db";
import { authMiddleware } from "../middleware/auth";

const analyticsRouter = new Hono();

analyticsRouter.use("/*", authMiddleware);

analyticsRouter.post(
  "/events",
  zValidator(
    "json",
    z.object({
      eventType: z.string(),
      payload: z.string(),
    })
  ),
  async (c) => {
    const { eventType, payload } = c.req.valid("json");
    
    await prisma.analyticsEvent.create({
      data: {
        eventType,
        payload,
      },
    });

    return c.json({ success: true }, 201);
  }
);

export { analyticsRouter };