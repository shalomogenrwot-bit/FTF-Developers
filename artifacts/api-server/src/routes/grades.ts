import { Router } from "express";
import { db } from "@workspace/db";
import { gradesTable, studentsTable, subjectsTable, classesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router({ mergeParams: true });

function calcGrade(marks: number, total: number): string {
  const pct = (marks / total) * 100;
  if (pct >= 90) return "A+";
  if (pct >= 80) return "A";
  if (pct >= 70) return "B";
  if (pct >= 60) return "C";
  if (pct >= 50) return "D";
  return "F";
}

router.get("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const records = await db
    .select({
      id: gradesTable.id,
      schoolId: gradesTable.schoolId,
      studentId: gradesTable.studentId,
      subjectId: gradesTable.subjectId,
      classId: gradesTable.classId,
      term: gradesTable.term,
      marks: gradesTable.marks,
      totalMarks: gradesTable.totalMarks,
      grade: gradesTable.grade,
      remarks: gradesTable.remarks,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
      subjectName: subjectsTable.name,
      className: classesTable.name,
    })
    .from(gradesTable)
    .leftJoin(studentsTable, eq(gradesTable.studentId, studentsTable.id))
    .leftJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
    .leftJoin(classesTable, eq(gradesTable.classId, classesTable.id))
    .where(eq(gradesTable.schoolId, schoolId));

  res.json(
    records.map((r) => ({
      ...r,
      studentName: r.studentFirstName ? `${r.studentFirstName} ${r.studentLastName}` : null,
    }))
  );
});

router.post("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const { marks, totalMarks } = req.body;
  const grade = calcGrade(marks, totalMarks);
  const [record] = await db
    .insert(gradesTable)
    .values({ ...req.body, schoolId, grade })
    .returning();
  res.status(201).json({ ...record, studentName: null, subjectName: null, className: null });
});

router.patch("/:id", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const id = parseInt(req.params.id);
  const updates: Record<string, unknown> = { ...req.body };
  if (updates.marks !== undefined && updates.totalMarks !== undefined) {
    updates.grade = calcGrade(updates.marks as number, updates.totalMarks as number);
  }
  const [record] = await db
    .update(gradesTable)
    .set(updates)
    .where(and(eq(gradesTable.id, id), eq(gradesTable.schoolId, schoolId)))
    .returning();
  if (!record) return res.status(404).json({ error: "Grade not found" });
  res.json({ ...record, studentName: null, subjectName: null, className: null });
});

export default router;
