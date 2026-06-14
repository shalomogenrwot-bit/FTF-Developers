import { Router, type IRouter } from "express";
import healthRouter from "./health";
import schoolsRouter from "./schools";
import studentsRouter from "./students";
import staffRouter from "./staff";
import classesRouter from "./classes";
import subjectsRouter from "./subjects";
import attendanceRouter from "./attendance";
import feesRouter from "./fees";
import gradesRouter from "./grades";
import notificationsRouter from "./notifications";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);

router.use("/schools", schoolsRouter);
router.use("/schools/:schoolId/students", studentsRouter);
router.use("/schools/:schoolId/staff", staffRouter);
router.use("/schools/:schoolId/classes", classesRouter);
router.use("/schools/:schoolId/subjects", subjectsRouter);
router.use("/schools/:schoolId/attendance", attendanceRouter);
router.use("/schools/:schoolId/fees", feesRouter);
router.use("/schools/:schoolId/grades", gradesRouter);
router.use("/schools/:schoolId/notifications", notificationsRouter);
router.use("/dashboard", dashboardRouter);
router.use("/", dashboardRouter);

export default router;
