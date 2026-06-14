import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useListStudents, 
  getListStudentsQueryKey,
  useCreateStudent,
  StudentInputGender
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, User } from "lucide-react";
import { toast } from "sonner";

export default function StudentsList() {
  const schoolId = 1;
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddOpen, setIsAddOpen] = useState(false);

  const { data: students, isLoading } = useListStudents(schoolId, {
    query: { queryKey: getListStudentsQueryKey(schoolId) }
  });

  const createStudent = useCreateStudent();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    admissionNumber: "",
    gender: StudentInputGender.male,
    parentName: "",
    parentPhone: "",
    classId: null as number | null
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createStudent.mutate(
      { schoolId, data: formData },
      {
        onSuccess: () => {
          toast.success("Student enrolled successfully");
          setIsAddOpen(false);
          queryClient.invalidateQueries({ queryKey: getListStudentsQueryKey(schoolId) });
          setFormData({ firstName: "", lastName: "", admissionNumber: "", gender: StudentInputGender.male, parentName: "", parentPhone: "", classId: null });
        },
        onError: () => {
          toast.error("Failed to enroll student");
        }
      }
    );
  };

  const filteredStudents = students?.filter(s => 
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.admissionNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Students</h1>
          <p className="text-muted-foreground mt-1">Manage student directory and enrollment.</p>
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="w-4 h-4 mr-2" /> Enroll Student</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Enroll New Student</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input id="firstName" value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input id="lastName" value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="admissionNumber">Admission Number</Label>
                  <Input id="admissionNumber" value={formData.admissionNumber} onChange={e => setFormData({...formData, admissionNumber: e.target.value})} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={formData.gender} onValueChange={(val: any) => setFormData({...formData, gender: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2 border-t pt-4 mt-2">
                <h4 className="text-sm font-medium text-muted-foreground">Parent Details</h4>
              </div>
              <div className="space-y-2">
                <Label htmlFor="parentName">Parent Name</Label>
                <Input id="parentName" value={formData.parentName} onChange={e => setFormData({...formData, parentName: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parentPhone">Parent Phone</Label>
                <Input id="parentPhone" value={formData.parentPhone} onChange={e => setFormData({...formData, parentPhone: e.target.value})} required />
              </div>
              <div className="flex justify-end pt-4">
                <Button type="submit" disabled={createStudent.isPending}>
                  {createStudent.isPending ? "Enrolling..." : "Enroll Student"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="py-4 border-b">
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or admission no..." 
              className="pl-9 bg-muted/50" 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 space-y-4">
              {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : filteredStudents?.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground flex flex-col items-center">
              <User className="w-12 h-12 mb-3 text-muted" />
              <p>No students found.</p>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b bg-muted/50">
                  <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Student</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Adm No.</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Class</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Parent</th>
                    <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {filteredStudents?.map(student => (
                    <tr key={student.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4 align-middle">
                        <div className="font-medium">{student.firstName} {student.lastName}</div>
                        <div className="text-xs text-muted-foreground capitalize">{student.gender}</div>
                      </td>
                      <td className="p-4 align-middle font-mono text-xs">{student.admissionNumber}</td>
                      <td className="p-4 align-middle">{student.className || "Unassigned"}</td>
                      <td className="p-4 align-middle">
                        <div>{student.parentName}</div>
                        <div className="text-xs text-muted-foreground">{student.parentPhone}</div>
                      </td>
                      <td className="p-4 align-middle">
                        <Badge variant={student.status === 'active' ? 'default' : 'secondary'}>
                          {student.status}
                        </Badge>
                      </td>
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
