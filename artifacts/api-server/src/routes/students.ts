import { Router } from "express";
import { db } from "@workspace/db";
import { studentsTable, classesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const classId = req.query.classId ? parseInt(req.query.classId as string) : undefined;

  let students = await db
    .select({
      id: studentsTable.id,
      schoolId: studentsTable.schoolId,
      classId: studentsTable.classId,
      admissionNumber: studentsTable.admissionNumber,
      firstName: studentsTable.firstName,
      lastName: studentsTable.lastName,
      gender: studentsTable.gender,
      dateOfBirth: studentsTable.dateOfBirth,
      parentName: studentsTable.parentName,
      parentPhone: studentsTable.parentPhone,
      parentEmail: studentsTable.parentEmail,
      address: studentsTable.address,
      status: studentsTable.status,
      enrolledAt: studentsTable.enrolledAt,
      className: classesTable.name,
    })
    .from(studentsTable)
    .leftJoin(classesTable, eq(studentsTable.classId, classesTable.id))
    .where(eq(studentsTable.schoolId, schoolId));

  if (classId) {
    students = students.filter((s) => s.classId === classId);
  }

  const search = req.query.search as string | undefined;
  if (search) {
    const q = search.toLowerCase();
    students = students.filter(
      (s) =>
        s.firstName.toLowerCase().includes(q) ||
        s.lastName.toLowerCase().includes(q) ||
        s.admissionNumber.toLowerCase().includes(q)
    );
  }

  res.json(students);
});

router.post("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const [student] = await db
    .insert(studentsTable)
    .values({ ...req.body, schoolId })
    .returning();
  const [cls] = student.classId
    ? await db.select().from(classesTable).where(eq(classesTable.id, student.classId))
    : [null];
  res.status(201).json({ ...student, className: cls?.name ?? null });
});

router.get("/:id", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const id = parseInt(req.params.id);
  const [row] = await db
    .select({
      id: studentsTable.id,
      schoolId: studentsTable.schoolId,
      classId: studentsTable.classId,
      admissionNumber: studentsTable.admissionNumber,
      firstName: studentsTable.firstName,
      lastName: studentsTable.lastName,
      gender: studentsTable.gender,
      dateOfBirth: studentsTable.dateOfBirth,
      parentName: studentsTable.parentName,
      parentPhone: studentsTable.parentPhone,
      parentEmail: studentsTable.parentEmail,
      address: studentsTable.address,
      status: studentsTable.status,
      enrolledAt: studentsTable.enrolledAt,
      className: classesTable.name,
    })
    .from(studentsTable)
    .leftJoin(classesTable, eq(studentsTable.classId, classesTable.id))
    .where(and(eq(studentsTable.id, id), eq(studentsTable.schoolId, schoolId)));
  if (!row) return res.status(404).json({ error: "Student not found" });
  res.json(row);
});

router.patch("/:id", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const id = parseInt(req.params.id);
  const [student] = await db
    .update(studentsTable)
    .set(req.body)
    .where(and(eq(studentsTable.id, id), eq(studentsTable.schoolId, schoolId)))
    .returning();
  if (!student) return res.status(404).json({ error: "Student not found" });
  const [cls] = student.classId
    ? await db.select().from(classesTable).where(eq(classesTable.id, student.classId))
    : [null];
  res.json({ ...student, className: cls?.name ?? null });
});

router.delete("/:id", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const id = parseInt(req.params.id);
  await db
    .delete(studentsTable)
    .where(and(eq(studentsTable.id, id), eq(studentsTable.schoolId, schoolId)));
  res.status(204).send();
});

export default router;
