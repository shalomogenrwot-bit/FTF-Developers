import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListStaff,
  getListStaffQueryKey,
  useCreateStaff,
  useDeleteStaff,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { Plus, UserCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";

const ROLES = ["teacher", "admin", "headteacher", "accountant", "librarian", "other"] as const;
const statusColors: Record<string, string> = { active: "default", on_leave: "secondary", terminated: "destructive" };

export default function StaffList() {
  const schoolId = 1;
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState({
    firstName: "", lastName: "", role: "teacher" as (typeof ROLES)[number],
    phone: "", email: "", salary: "",
  });

  const { data: staff, isLoading } = useListStaff(schoolId, {
    query: { queryKey: getListStaffQueryKey(schoolId) },
  });

  const createStaff = useCreateStaff();
  const deleteStaff = useDeleteStaff();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createStaff.mutate(
      { schoolId, data: { ...form, salary: form.salary ? parseInt(form.salary) : undefined } },
      {
        onSuccess: () => {
          toast.success("Staff member added");
          setIsAddOpen(false);
          queryClient.invalidateQueries({ queryKey: getListStaffQueryKey(schoolId) });
          setForm({ firstName: "", lastName: "", role: "teacher", phone: "", email: "", salary: "" });
        },
        onError: () => toast.error("Failed to add staff member"),
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteStaff.mutate(
      { schoolId, id },
      {
        onSuccess: () => {
          toast.success("Staff member removed");
          queryClient.invalidateQueries({ queryKey: getListStaffQueryKey(schoolId) });
        },
        onError: () => toast.error("Failed to remove staff member"),
      }
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Staff</h1>
          <p className="text-muted-foreground mt-1">Manage teaching and administrative staff.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-staff"><Plus className="w-4 h-4 mr-2" /> Add Staff</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Add Staff Member</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>First Name</Label>
                  <Input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} required data-testid="input-staff-firstname" />
                </div>
                <div className="space-y-2">
                  <Label>Last Name</Label>
                  <Input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} required data-testid="input-staff-lastname" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={form.role} onValueChange={(v: any) => setForm({ ...form, role: v })}>
                  <SelectTrigger data-testid="select-staff-role"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {ROLES.map(r => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required data-testid="input-staff-phone" />
                </div>
                <div className="space-y-2">
                  <Label>Salary (UGX)</Label>
                  <Input type="number" value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} data-testid="input-staff-salary" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} data-testid="input-staff-email" />
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={createStaff.isPending} data-testid="button-submit-staff">
                  {createStaff.isPending ? "Adding..." : "Add Staff Member"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 space-y-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : staff?.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <UserCircle className="w-12 h-12 mb-3 text-muted" />
              <p>No staff members added yet.</p>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full caption-bottom text-sm">
                <thead className="[&_tr]:border-b bg-muted/50">
                  <tr>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Name</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Role</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Phone</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Salary</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Status</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground"></th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {staff?.map(member => (
                    <tr key={member.id} className="border-b transition-colors hover:bg-muted/50" data-testid={`row-staff-${member.id}`}>
                      <td className="p-4">
                        <div className="font-medium">{member.firstName} {member.lastName}</div>
                        <div className="text-xs text-muted-foreground">{member.email || "—"}</div>
                      </td>
                      <td className="p-4 capitalize">{member.role}</td>
                      <td className="p-4">{member.phone}</td>
                      <td className="p-4">{member.salary ? `UGX ${member.salary.toLocaleString()}` : "—"}</td>
                      <td className="p-4">
                        <Badge variant={statusColors[member.status] as any}>{member.status.replace("_", " ")}</Badge>
                      </td>
                      <td className="p-4">
                        <Button size="icon" variant="ghost" onClick={() => handleDelete(member.id)} data-testid={`button-delete-staff-${member.id}`}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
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
