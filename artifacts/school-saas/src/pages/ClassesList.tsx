import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListClasses,
  getListClassesQueryKey,
  useCreateClass,
  useListStaff,
  getListStaffQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Plus, GraduationCap } from "lucide-react";
import { toast } from "sonner";

export default function ClassesList() {
  const schoolId = 1;
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState({ name: "", stream: "", year: new Date().getFullYear().toString(), teacherId: "" });

  const { data: classes, isLoading } = useListClasses(schoolId, {
    query: { queryKey: getListClassesQueryKey(schoolId) },
  });
  const { data: staff } = useListStaff(schoolId, { query: { queryKey: getListStaffQueryKey(schoolId) } });
  const teachers = staff?.filter(s => s.role === "teacher" || s.role === "headteacher") ?? [];

  const createClass = useCreateClass();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createClass.mutate(
      {
        schoolId,
        data: {
          name: form.name,
          stream: form.stream || undefined,
          year: parseInt(form.year),
          teacherId: form.teacherId ? parseInt(form.teacherId) : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Class created");
          setIsAddOpen(false);
          queryClient.invalidateQueries({ queryKey: getListClassesQueryKey(schoolId) });
          setForm({ name: "", stream: "", year: new Date().getFullYear().toString(), teacherId: "" });
        },
        onError: () => toast.error("Failed to create class"),
      }
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Classes</h1>
          <p className="text-muted-foreground mt-1">Manage class streams and teacher assignments.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-class"><Plus className="w-4 h-4 mr-2" /> Add Class</Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader><DialogTitle>Create Class</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Class Name</Label>
                  <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. P.1" required data-testid="input-class-name" />
                </div>
                <div className="space-y-2">
                  <Label>Stream</Label>
                  <Input value={form.stream} onChange={e => setForm({ ...form, stream: e.target.value })} placeholder="e.g. A, B" data-testid="input-class-stream" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Academic Year</Label>
                <Input type="number" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} required data-testid="input-class-year" />
              </div>
              <div className="space-y-2">
                <Label>Class Teacher (optional)</Label>
                <Select value={form.teacherId} onValueChange={v => setForm({ ...form, teacherId: v })}>
                  <SelectTrigger data-testid="select-class-teacher"><SelectValue placeholder="Select teacher" /></SelectTrigger>
                  <SelectContent>
                    {teachers.map(t => (
                      <SelectItem key={t.id} value={String(t.id)}>{t.firstName} {t.lastName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={createClass.isPending} data-testid="button-submit-class">
                  {createClass.isPending ? "Creating..." : "Create Class"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading
          ? [1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-28 w-full rounded-lg" />)
          : classes?.length === 0
          ? (
            <div className="col-span-3 py-16 flex flex-col items-center text-muted-foreground">
              <GraduationCap className="w-12 h-12 mb-3 text-muted" />
              <p>No classes created yet.</p>
            </div>
          )
          : classes?.map(cls => (
            <Card key={cls.id} className="hover:shadow-md transition-shadow" data-testid={`card-class-${cls.id}`}>
              <CardContent className="p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xl font-bold">{cls.name}{cls.stream ? ` ${cls.stream}` : ""}</p>
                    <p className="text-sm text-muted-foreground">{cls.year} Academic Year</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">{cls.studentCount}</p>
                    <p className="text-xs text-muted-foreground">students</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground mt-3">
                  Teacher: <span className="text-foreground">{cls.teacherName || "Unassigned"}</span>
                </p>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
