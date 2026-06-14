import { Router } from "express";
import { db } from "@workspace/db";
import { staffTable, subjectsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const staffList = await db
    .select({
      id: staffTable.id,
      schoolId: staffTable.schoolId,
      firstName: staffTable.firstName,
      lastName: staffTable.lastName,
      role: staffTable.role,
      phone: staffTable.phone,
      email: staffTable.email,
      subjectId: staffTable.subjectId,
      subjectName: subjectsTable.name,
      salary: staffTable.salary,
      status: staffTable.status,
      joinedAt: staffTable.joinedAt,
    })
    .from(staffTable)
    .leftJoin(subjectsTable, eq(staffTable.subjectId, subjectsTable.id))
    .where(eq(staffTable.schoolId, schoolId));
  res.json(staffList);
});

router.post("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const [staff] = await db
    .insert(staffTable)
    .values({ ...req.body, schoolId })
    .returning();
  const [sub] = staff.subjectId
    ? await db.select().from(subjectsTable).where(eq(subjectsTable.id, staff.subjectId))
    : [null];
  res.status(201).json({ ...staff, subjectName: sub?.name ?? null });
});

router.get("/:id", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const id = parseInt(req.params.id);
  const [row] = await db
    .select({
      id: staffTable.id,
      schoolId: staffTable.schoolId,
      firstName: staffTable.firstName,
      lastName: staffTable.lastName,
      role: staffTable.role,
      phone: staffTable.phone,
      email: staffTable.email,
      subjectId: staffTable.subjectId,
      subjectName: subjectsTable.name,
      salary: staffTable.salary,
      status: staffTable.status,
      joinedAt: staffTable.joinedAt,
    })
    .from(staffTable)
    .leftJoin(subjectsTable, eq(staffTable.subjectId, subjectsTable.id))
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)));
  if (!row) return res.status(404).json({ error: "Staff member not found" });
  res.json(row);
});

router.patch("/:id", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const id = parseInt(req.params.id);
  const [staff] = await db
    .update(staffTable)
    .set(req.body)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)))
    .returning();
  if (!staff) return res.status(404).json({ error: "Staff member not found" });
  const [sub] = staff.subjectId
    ? await db.select().from(subjectsTable).where(eq(subjectsTable.id, staff.subjectId))
    : [null];
  res.json({ ...staff, subjectName: sub?.name ?? null });
});

router.delete("/:id", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const id = parseInt(req.params.id);
  await db
    .delete(staffTable)
    .where(and(eq(staffTable.id, id), eq(staffTable.schoolId, schoolId)));
  res.status(204).send();
});

export default router;
