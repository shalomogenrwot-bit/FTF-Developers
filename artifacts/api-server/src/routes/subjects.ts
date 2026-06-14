import { Router } from "express";
import { db } from "@workspace/db";
import { subjectsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const subjects = await db
    .select()
    .from(subjectsTable)
    .where(eq(subjectsTable.schoolId, schoolId));
  res.json(subjects);
});

router.post("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const [subject] = await db
    .insert(subjectsTable)
    .values({ ...req.body, schoolId })
    .returning();
  res.status(201).json(subject);
});

export default router;
