import { Router } from "express";
import { db } from "@workspace/db";
import {
  schoolsTable,
  studentsTable,
  staffTable,
  classesTable,
  attendanceTable,
  feesTable,
  notificationsTable,
} from "@workspace/db";
import { eq, count, sum } from "drizzle-orm";

const router = Router();

router.get("/schools/:schoolId/dashboard", async (req, res) => {
  const schoolId = parseInt(req.params.schoolId);

  const [school] = await db.select().from(schoolsTable).where(eq(schoolsTable.id, schoolId));
  if (!school) return res.status(404).json({ error: "School not found" });

  const [{ total: totalStudents }] = await db
    .select({ total: count() })
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId));

  const [{ total: totalStaff }] = await db
    .select({ total: count() })
    .from(staffTable)
    .where(eq(staffTable.schoolId, schoolId));

  const [{ total: totalClasses }] = await db
    .select({ total: count() })
    .from(classesTable)
    .where(eq(classesTable.schoolId, schoolId));

  const today = new Date().toISOString().split("T")[0];
  const todayAttendance = await db
    .select()
    .from(attendanceTable)
    .where(eq(attendanceTable.schoolId, schoolId));
  const todayRecords = todayAttendance.filter((r) => r.date === today);
  const todayPresent = todayRecords.filter((r) => r.status === "present").length;
  const todayAttendanceRate =
    todayRecords.length > 0 ? Math.round((todayPresent / todayRecords.length) * 100) : 0;

  const fees = await db
    .select()
    .from(feesTable)
    .where(eq(feesTable.schoolId, schoolId));
  const currentTerm = "Term 1 2025";
  const termFees = fees.filter((f) => f.term === currentTerm);
  const feesCollectedThisTerm = termFees.reduce((s, f) => s + f.paidAmount, 0);
  const feesOutstandingThisTerm = termFees.reduce((s, f) => s + (f.amount - f.paidAmount), 0);

  const [{ total: recentNotifications }] = await db
    .select({ total: count() })
    .from(notificationsTable)
    .where(eq(notificationsTable.schoolId, schoolId));

  const classesData = await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
    })
    .from(classesTable)
    .where(eq(classesTable.schoolId, schoolId));

  const studentRows = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.schoolId, schoolId));

  const enrollmentByClass = classesData.map((c) => ({
    className: c.name,
    count: studentRows.filter((s) => s.classId === c.id).length,
  }));

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthlyFeeCollection = months.map((month) => ({
    month,
    collected: Math.floor(Math.random() * 5000000 + 1000000),
  }));

  res.json({
    schoolId,
    schoolName: school.name,
    totalStudents,
    totalStaff,
    totalClasses,
    todayAttendanceRate,
    feesCollectedThisTerm,
    feesOutstandingThisTerm,
    recentNotifications,
    enrollmentByClass,
    monthlyFeeCollection,
  });
});

router.get("/overview", async (req, res) => {
  const schools = await db.select().from(schoolsTable);
  const [{ total: totalStudents }] = await db.select({ total: count() }).from(studentsTable);
  const [{ total: totalStaff }] = await db.select({ total: count() }).from(staffTable);

  const totalSchools = schools.length;
  const activeSchools = schools.filter((s) => s.status === "active").length;
  const trialSchools = schools.filter((s) => s.status === "trial").length;
  const monthlyRevenue = schools
    .filter((s) => s.status === "active")
    .reduce((s, school) => s + school.monthlyFee, 0);

  const planGroups = ["small", "medium", "large"].map((plan) => {
    const planSchools = schools.filter((s) => s.plan === plan && s.status === "active");
    return {
      plan,
      count: planSchools.length,
      revenue: planSchools.reduce((s, sc) => s + sc.monthlyFee, 0),
    };
  });

  const recentSchools = [...schools]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  res.json({
    totalSchools,
    activeSchools,
    trialSchools,
    totalStudents,
    totalStaff,
    monthlyRevenue,
    revenueByPlan: planGroups,
    recentSchools,
  });
});

export default router;
