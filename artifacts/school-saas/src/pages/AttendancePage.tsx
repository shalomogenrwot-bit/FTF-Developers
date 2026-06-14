import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListAttendance,
  getListAttendanceQueryKey,
  useMarkAttendance,
  useGetAttendanceSummary,
  getGetAttendanceSummaryQueryKey,
  useListClasses,
  getListClassesQueryKey,
  useListStudents,
  getListStudentsQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, CalendarCheck, Users } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  present: "default",
  absent: "destructive",
  late: "secondary",
  excused: "outline",
};

export default function AttendancePage() {
  const schoolId = 1;
  const queryClient = useQueryClient();
  const [isMarkOpen, setIsMarkOpen] = useState(false);
  const today = new Date().toISOString().split("T")[0];
  const [form, setForm] = useState({
    studentId: "",
    classId: "",
    date: today,
    status: "present" as "present" | "absent" | "late" | "excused",
    notes: "",
  });

  const { data: records, isLoading } = useListAttendance(schoolId, {
    query: { queryKey: getListAttendanceQueryKey(schoolId) },
  });
  const { data: summary } = useGetAttendanceSummary(schoolId, {
    query: { queryKey: getGetAttendanceSummaryQueryKey(schoolId) },
  });
  const { data: classes } = useListClasses(schoolId, { query: { queryKey: getListClassesQueryKey(schoolId) } });
  const { data: students } = useListStudents(schoolId, { query: { queryKey: getListStudentsQueryKey(schoolId) } });

  const markAttendance = useMarkAttendance();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId || !form.classId) {
      toast.error("Please select a student and class");
      return;
    }
    markAttendance.mutate(
      {
        schoolId,
        data: {
          studentId: parseInt(form.studentId),
          classId: parseInt(form.classId),
          date: form.date,
          status: form.status,
          notes: form.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Attendance marked");
          setIsMarkOpen(false);
          queryClient.invalidateQueries({ queryKey: getListAttendanceQueryKey(schoolId) });
          queryClient.invalidateQueries({ queryKey: getGetAttendanceSummaryQueryKey(schoolId) });
          setForm({ studentId: "", classId: "", date: today, status: "present", notes: "" });
        },
        onError: () => toast.error("Failed to mark attendance"),
      }
    );
  };

  const todayRecords = records?.filter(r => r.date === today) ?? [];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Attendance</h1>
          <p className="text-muted-foreground mt-1">Track daily student attendance.</p>
        </div>
        <Dialog open={isMarkOpen} onOpenChange={setIsMarkOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-mark-attendance"><Plus className="w-4 h-4 mr-2" /> Mark Attendance</Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>Mark Attendance</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Class</Label>
                <Select value={form.classId} onValueChange={v => setForm({ ...form, classId: v })}>
                  <SelectTrigger data-testid="select-attendance-class"><SelectValue placeholder="Select class" /></SelectTrigger>
                  <SelectContent>
                    {classes?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}{c.stream ? ` ${c.stream}` : ""}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Student</Label>
                <Select value={form.studentId} onValueChange={v => setForm({ ...form, studentId: v })}>
                  <SelectTrigger data-testid="select-attendance-student"><SelectValue placeholder="Select student" /></SelectTrigger>
                  <SelectContent>
                    {students
                      ?.filter(s => !form.classId || s.classId === parseInt(form.classId))
                      .map(s => <SelectItem key={s.id} value={String(s.id)}>{s.firstName} {s.lastName}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <input
                  type="date"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  value={form.date}
                  onChange={e => setForm({ ...form, date: e.target.value })}
                  data-testid="input-attendance-date"
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v: any) => setForm({ ...form, status: v })}>
                  <SelectTrigger data-testid="select-attendance-status"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="present">Present</SelectItem>
                    <SelectItem value="absent">Absent</SelectItem>
                    <SelectItem value="late">Late</SelectItem>
                    <SelectItem value="excused">Excused</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={markAttendance.isPending} data-testid="button-submit-attendance">
                  {markAttendance.isPending ? "Marking..." : "Mark Attendance"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overall Rate</CardTitle>
            <CalendarCheck className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{summary?.attendanceRate ?? 0}%</div>
            <p className="text-xs text-muted-foreground">All-time attendance</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Present</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold">{summary?.presentCount ?? 0}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Absent</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-destructive">{summary?.absentCount ?? 0}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Late</CardTitle></CardHeader>
          <CardContent><div className="text-2xl font-bold text-secondary-foreground">{summary?.lateCount ?? 0}</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Today&apos;s Attendance — {today}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 space-y-4">{[1,2,3].map(i => <Skeleton key={i} className="h-10 w-full" />)}</div>
          ) : todayRecords.length === 0 ? (
            <div className="p-10 text-center text-muted-foreground">No attendance records for today yet.</div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="h-10 px-4 text-left font-medium text-muted-foreground">Student</th>
                    <th className="h-10 px-4 text-left font-medium text-muted-foreground">Class</th>
                    <th className="h-10 px-4 text-left font-medium text-muted-foreground">Status</th>
                    <th className="h-10 px-4 text-left font-medium text-muted-foreground">Notes</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {todayRecords.map(r => (
                    <tr key={r.id} className="border-b hover:bg-muted/50" data-testid={`row-attendance-${r.id}`}>
                      <td className="p-4">{r.studentName || `Student #${r.studentId}`}</td>
                      <td className="p-4">{r.className || `Class #${r.classId}`}</td>
                      <td className="p-4">
                        <Badge variant={statusColors[r.status] as any}>{r.status}</Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">{r.notes || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
