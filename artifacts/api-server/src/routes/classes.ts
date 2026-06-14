import { Router } from "express";
import { db } from "@workspace/db";
import { classesTable, staffTable, studentsTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const classes = await db
    .select({
      id: classesTable.id,
      schoolId: classesTable.schoolId,
      name: classesTable.name,
      stream: classesTable.stream,
      year: classesTable.year,
      teacherId: classesTable.teacherId,
      teacherFirstName: staffTable.firstName,
      teacherLastName: staffTable.lastName,
    })
    .from(classesTable)
    .leftJoin(staffTable, eq(classesTable.teacherId, staffTable.id))
    .where(eq(classesTable.schoolId, schoolId));

  const counts = await db
    .select({ classId: studentsTable.classId, count: count() })
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId))
    .groupBy(studentsTable.classId);

  const countMap = new Map(counts.map((c) => [c.classId, c.count]));

  res.json(
    classes.map((c) => ({
      id: c.id,
      schoolId: c.schoolId,
      name: c.name,
      stream: c.stream,
      year: c.year,
      teacherId: c.teacherId,
      teacherName:
        c.teacherFirstName ? `${c.teacherFirstName} ${c.teacherLastName}` : null,
      studentCount: countMap.get(c.id) ?? 0,
    }))
  );
});

router.post("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const [cls] = await db
    .insert(classesTable)
    .values({ ...req.body, schoolId })
    .returning();
  res.status(201).json({ ...cls, teacherName: null, studentCount: 0 });
});

export default router;
