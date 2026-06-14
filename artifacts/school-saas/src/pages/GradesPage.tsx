import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListGrades,
  getListGradesQueryKey,
  useCreateGrade,
  useListStudents,
  getListStudentsQueryKey,
  useListSubjects,
  getListSubjectsQueryKey,
  useListClasses,
  getListClassesQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { Plus, FileText } from "lucide-react";
import { toast } from "sonner";

const gradeColors: Record<string, string> = {
  "A+": "default", "A": "default", "B": "secondary",
  "C": "secondary", "D": "outline", "F": "destructive",
};

const TERMS = ["Term 1 2025", "Term 2 2025", "Term 3 2025"];

export default function GradesPage() {
  const schoolId = 1;
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [filterTerm, setFilterTerm] = useState("");
  const [form, setForm] = useState({
    studentId: "",
    subjectId: "",
    classId: "",
    term: TERMS[0],
    marks: "",
    totalMarks: "100",
    remarks: "",
  });

  const { data: grades, isLoading } = useListGrades(schoolId, {
    query: { queryKey: getListGradesQueryKey(schoolId) },
  });
  const { data: students } = useListStudents(schoolId, { query: { queryKey: getListStudentsQueryKey(schoolId) } });
  const { data: subjects } = useListSubjects(schoolId, { query: { queryKey: getListSubjectsQueryKey(schoolId) } });
  const { data: classes } = useListClasses(schoolId, { query: { queryKey: getListClassesQueryKey(schoolId) } });

  const createGrade = useCreateGrade();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId || !form.subjectId || !form.classId) {
      toast.error("Please fill all required fields");
      return;
    }
    createGrade.mutate(
      {
        schoolId,
        data: {
          studentId: parseInt(form.studentId),
          subjectId: parseInt(form.subjectId),
          classId: parseInt(form.classId),
          term: form.term,
          marks: parseFloat(form.marks),
          totalMarks: parseFloat(form.totalMarks),
          remarks: form.remarks || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Grade entered");
          setIsAddOpen(false);
          queryClient.invalidateQueries({ queryKey: getListGradesQueryKey(schoolId) });
          setForm({ studentId: "", subjectId: "", classId: "", term: TERMS[0], marks: "", totalMarks: "100", remarks: "" });
        },
        onError: () => toast.error("Failed to enter grade"),
      }
    );
  };

  const filteredGrades = filterTerm
    ? grades?.filter(g => g.term === filterTerm)
    : grades;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Grades & Report Cards</h1>
          <p className="text-muted-foreground mt-1">Enter and review student academic performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={filterTerm} onValueChange={setFilterTerm}>
            <SelectTrigger className="w-40" data-testid="select-filter-term">
              <SelectValue placeholder="All Terms" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Terms</SelectItem>
              {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-add-grade"><Plus className="w-4 h-4 mr-2" /> Enter Grade</Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader><DialogTitle>Enter Grade</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Student</Label>
                    <Select value={form.studentId} onValueChange={v => setForm({ ...form, studentId: v })}>
                      <SelectTrigger data-testid="select-grade-student"><SelectValue placeholder="Student" /></SelectTrigger>
                      <SelectContent>
                        {students?.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.firstName} {s.lastName}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Class</Label>
                    <Select value={form.classId} onValueChange={v => setForm({ ...form, classId: v })}>
                      <SelectTrigger data-testid="select-grade-class"><SelectValue placeholder="Class" /></SelectTrigger>
                      <SelectContent>
                        {classes?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Subject</Label>
                    <Select value={form.subjectId} onValueChange={v => setForm({ ...form, subjectId: v })}>
                      <SelectTrigger data-testid="select-grade-subject"><SelectValue placeholder="Subject" /></SelectTrigger>
                      <SelectContent>
                        {subjects?.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Term</Label>
                    <Select value={form.term} onValueChange={v => setForm({ ...form, term: v })}>
                      <SelectTrigger data-testid="select-grade-term"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Marks Scored</Label>
                    <Input type="number" step="0.5" value={form.marks} onChange={e => setForm({ ...form, marks: e.target.value })} required data-testid="input-grade-marks" />
                  </div>
                  <div className="space-y-2">
                    <Label>Total Marks</Label>
                    <Input type="number" value={form.totalMarks} onChange={e => setForm({ ...form, totalMarks: e.target.value })} required data-testid="input-grade-total" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Remarks (optional)</Label>
                  <Input value={form.remarks} onChange={e => setForm({ ...form, remarks: e.target.value })} data-testid="input-grade-remarks" />
                </div>
                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={createGrade.isPending} data-testid="button-submit-grade">
                    {createGrade.isPending ? "Saving..." : "Save Grade"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><FileText className="w-4 h-4" /> Grade Records</CardTitle></CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 space-y-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : filteredGrades?.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <FileText className="w-12 h-12 mb-3 text-muted" />
              <p>No grades entered yet.</p>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Student</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Subject</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Class</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Term</th>
                    <th className="h-12 px-4 text-right font-medium text-muted-foreground">Marks</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Grade</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Remarks</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {filteredGrades?.map(g => (
                    <tr key={g.id} className="border-b hover:bg-muted/50" data-testid={`row-grade-${g.id}`}>
                      <td className="p-4 font-medium">{g.studentName || `Student #${g.studentId}`}</td>
                      <td className="p-4">{g.subjectName || `Subject #${g.subjectId}`}</td>
                      <td className="p-4">{g.className || `Class #${g.classId}`}</td>
                      <td className="p-4 text-muted-foreground">{g.term}</td>
                      <td className="p-4 text-right">{g.marks} / {g.totalMarks}</td>
                      <td className="p-4">
                        <Badge variant={gradeColors[g.grade] as any}>{g.grade}</Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">{g.remarks || "—"}</td>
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
