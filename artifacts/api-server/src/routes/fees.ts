import { Router } from "express";
import { db } from "@workspace/db";
import { feesTable, studentsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router({ mergeParams: true });

router.get("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const records = await db
    .select({
      id: feesTable.id,
      schoolId: feesTable.schoolId,
      studentId: feesTable.studentId,
      description: feesTable.description,
      term: feesTable.term,
      amount: feesTable.amount,
      paidAmount: feesTable.paidAmount,
      status: feesTable.status,
      dueDate: feesTable.dueDate,
      paidAt: feesTable.paidAt,
      createdAt: feesTable.createdAt,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
    })
    .from(feesTable)
    .leftJoin(studentsTable, eq(feesTable.studentId, studentsTable.id))
    .where(eq(feesTable.schoolId, schoolId))
    .orderBy(feesTable.createdAt);

  res.json(
    records.map((r) => ({
      ...r,
      balance: r.amount - r.paidAmount,
      studentName: r.studentFirstName ? `${r.studentFirstName} ${r.studentLastName}` : null,
    }))
  );
});

router.post("/", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const [fee] = await db
    .insert(feesTable)
    .values({ ...req.body, schoolId, paidAmount: 0, status: "unpaid" })
    .returning();
  res.status(201).json({ ...fee, balance: fee.amount, studentName: null });
});

router.get("/summary", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const records = await db
    .select({
      id: feesTable.id,
      amount: feesTable.amount,
      paidAmount: feesTable.paidAmount,
      status: feesTable.status,
      paidAt: feesTable.paidAt,
      studentId: feesTable.studentId,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
    })
    .from(feesTable)
    .leftJoin(studentsTable, eq(feesTable.studentId, studentsTable.id))
    .where(eq(feesTable.schoolId, schoolId));

  const totalBilled = records.reduce((s, r) => s + r.amount, 0);
  const totalCollected = records.reduce((s, r) => s + r.paidAmount, 0);
  const totalBalance = totalBilled - totalCollected;
  const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;
  const paidCount = records.filter((r) => r.status === "paid").length;
  const unpaidCount = records.filter((r) => r.status === "unpaid").length;
  const partialCount = records.filter((r) => r.status === "partial").length;

  const recentPayments = records
    .filter((r) => r.paidAt && r.paidAmount > 0)
    .sort((a, b) => new Date(b.paidAt!).getTime() - new Date(a.paidAt!).getTime())
    .slice(0, 5)
    .map((r) => ({
      studentName: r.studentFirstName ? `${r.studentFirstName} ${r.studentLastName}` : "Unknown",
      amount: r.paidAmount,
      paidAt: r.paidAt!.toString(),
    }));

  res.json({ totalBilled, totalCollected, totalBalance, collectionRate, paidCount, unpaidCount, partialCount, recentPayments });
});

router.post("/:id/pay", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);
  const id = parseInt(req.params.id);
  const { amount } = req.body;

  const [existing] = await db
    .select()
    .from(feesTable)
    .where(and(eq(feesTable.id, id), eq(feesTable.schoolId, schoolId)));

  if (!existing) return res.status(404).json({ error: "Fee record not found" });

  const newPaid = Math.min(existing.paidAmount + amount, existing.amount);
  const newStatus = newPaid >= existing.amount ? "paid" : newPaid > 0 ? "partial" : "unpaid";

  const [updated] = await db
    .update(feesTable)
    .set({
      paidAmount: newPaid,
      status: newStatus,
      paidAt: newPaid >= existing.amount ? new Date() : existing.paidAt,
    })
    .where(eq(feesTable.id, id))
    .returning();

  res.json({ ...updated, balance: updated.amount - updated.paidAmount, studentName: null });
});

export default router;
