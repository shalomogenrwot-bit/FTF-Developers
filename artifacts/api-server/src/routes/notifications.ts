import { Router } from "express";
import { db } from "@workspace/db";
import { notificationsTable, studentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const records = await db
    .select()
    .from(notificationsTable)
    .where(eq(notificationsTable.schoolId, schoolId))
    .orderBy(notificationsTable.createdAt);
  res.json(records);
});

router.post("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const { message, recipientType, classId, studentIds } = req.body;

  let recipientCount = 0;
  const allStudents = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId));

  if (recipientType === "all_parents") {
    recipientCount = allStudents.filter((s) => s.parentPhone).length;
  } else if (recipientType === "class_parents" && classId) {
    recipientCount = allStudents.filter((s) => s.classId === classId && s.parentPhone).length;
  } else if (recipientType === "individual" && studentIds?.length) {
    recipientCount = studentIds.length;
  }

  const [notification] = await db
    .insert(notificationsTable)
    .values({
      schoolId,
      message,
      recipientType,
      classId: classId ?? null,
      recipientCount,
      status: "sent",
      sentAt: new Date(),
    })
    .returning();

  res.status(201).json(notification);
});

export default router;
