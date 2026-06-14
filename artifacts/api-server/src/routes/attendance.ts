import { Router } from "express";
import { db } from "@workspace/db";
import { attendanceTable, studentsTable, classesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const records = await db
    .select({
      id: attendanceTable.id,
      schoolId: attendanceTable.schoolId,
      studentId: attendanceTable.studentId,
      classId: attendanceTable.classId,
      date: attendanceTable.date,
      status: attendanceTable.status,
      notes: attendanceTable.notes,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
      className: classesTable.name,
    })
    .from(attendanceTable)
    .leftJoin(studentsTable, eq(attendanceTable.studentId, studentsTable.id))
    .leftJoin(classesTable, eq(attendanceTable.classId, classesTable.id))
    .where(eq(attendanceTable.schoolId, schoolId))
    .orderBy(attendanceTable.date);

  res.json(
    records.map((r) => ({
      ...r,
      studentName: r.studentFirstName ? `${r.studentFirstName} ${r.studentLastName}` : null,
    }))
  );
});

router.post("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const [record] = await db
    .insert(attendanceTable)
    .values({ ...req.body, schoolId })
    .returning();
  res.status(201).json({ ...record, studentName: null, className: null });
});

router.get("/summary", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const records = await db
    .select()
    .from(attendanceTable)
    .where(eq(attendanceTable.schoolId, schoolId));

  const total = records.length;
  const present = records.filter((r) => r.status === "present").length;
  const absent = records.filter((r) => r.status === "absent").length;
  const late = records.filter((r) => r.status === "late").length;
  const rate = total > 0 ? Math.round((present / total) * 100) : 0;

  const classCounts: Record<number, { present: number; total: number }> = {};
  for (const r of records) {
    if (!classCounts[r.classId]) classCounts[r.classId] = { present: 0, total: 0 };
    classCounts[r.classId].total++;
    if (r.status === "present") classCounts[r.classId].present++;
  }

  const classes = await db
    .select()
    .from(classesTable)
    .where(eq(classesTable.schoolId, schoolId));

  const students = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId));

  const studentCountByClass: Record<number, number> = {};
  for (const s of students) {
    if (s.classId) {
      studentCountByClass[s.classId] = (studentCountByClass[s.classId] ?? 0) + 1;
    }
  }

  const byClass = classes.map((c) => ({
    classId: c.id,
    className: c.name,
    presentRate:
      classCounts[c.id]?.total > 0
        ? Math.round((classCounts[c.id].present / classCounts[c.id].total) * 100)
        : 0,
    totalStudents: studentCountByClass[c.id] ?? 0,
  }));

  res.json({ totalDays: total, presentCount: present, absentCount: absent, lateCount: late, attendanceRate: rate, byClass });
});

export default router;
