import "dotenv/config";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import { PrismaClient } from "./generated/prisma/client";

const dbUrl = Bun.env["DATABASE_URL"];
if (!dbUrl) throw new Error("Critical error: DATABASE_URL not defined.");

const adapter = new PrismaLibSql({ url: dbUrl, });
const prisma = new PrismaClient({ adapter });

export { prisma };