import { Router } from "express";
import { db } from "@workspace/db";
import { schoolsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/", async (req, res) => {
  const schools = await db.select().from(schoolsTable).orderBy(schoolsTable.createdAt);
  res.json(schools);
});

router.post("/", async (req, res) => {
  const { name, address, phone, email, plan, logoUrl } = req.body;
  const monthlyFee = plan === "large" ? 500000 : plan === "medium" ? 250000 : 100000;
  const [school] = await db
    .insert(schoolsTable)
    .values({ name, address, phone, email, plan: plan ?? "small", logoUrl, monthlyFee, status: "trial" })
    .returning();
  res.status(201).json(school);
});

router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, id));
  if (!school) return res.status(404).json({ error: "School not found" });
  res.json(school);
});

router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const updates = req.body;
  if (updates.plan) {
    updates.monthlyFee = updates.plan === "large" ? 500000 : updates.plan === "medium" ? 250000 : 100000;
  }
  const [school] = await db
    .update(schoolsTable)
    .set(updates)
    .where(eq(schoolsTable.id, id))
    .returning();
  if (!school) return res.status(404).json({ error: "School not found" });
  res.json(school);
});

export default router;
