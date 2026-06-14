import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListFees,
  getListFeesQueryKey,
  useCreateFee,
  useRecordPayment,
  useGetFeeSummary,
  getGetFeeSummaryQueryKey,
  useListStudents,
  getListStudentsQueryKey,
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
import { Plus, Banknote, CreditCard } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = { paid: "default", partial: "secondary", unpaid: "destructive" };

const TERMS = ["Term 1 2025", "Term 2 2025", "Term 3 2025", "Term 1 2026"];

export default function FeesPage() {
  const schoolId = 1;
  const queryClient = useQueryClient();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [payingId, setPayingId] = useState<number | null>(null);
  const [payAmount, setPayAmount] = useState("");

  const [form, setForm] = useState({
    studentId: "",
    description: "School Fees",
    term: TERMS[0],
    amount: "",
    dueDate: "",
  });

  const { data: fees, isLoading } = useListFees(schoolId, {
    query: { queryKey: getListFeesQueryKey(schoolId) },
  });
  const { data: summary } = useGetFeeSummary(schoolId, {
    query: { queryKey: getGetFeeSummaryQueryKey(schoolId) },
  });
  const { data: students } = useListStudents(schoolId, { query: { queryKey: getListStudentsQueryKey(schoolId) } });

  const createFee = useCreateFee();
  const recordPayment = useRecordPayment();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentId) { toast.error("Select a student"); return; }
    createFee.mutate(
      {
        schoolId,
        data: {
          studentId: parseInt(form.studentId),
          description: form.description,
          term: form.term,
          amount: parseInt(form.amount),
          dueDate: form.dueDate || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Fee record created");
          setIsAddOpen(false);
          queryClient.invalidateQueries({ queryKey: getListFeesQueryKey(schoolId) });
          queryClient.invalidateQueries({ queryKey: getGetFeeSummaryQueryKey(schoolId) });
          setForm({ studentId: "", description: "School Fees", term: TERMS[0], amount: "", dueDate: "" });
        },
        onError: () => toast.error("Failed to create fee record"),
      }
    );
  };

  const handlePay = (id: number) => {
    const amount = parseInt(payAmount);
    if (!amount || amount <= 0) { toast.error("Enter a valid amount"); return; }
    recordPayment.mutate(
      { schoolId, id, data: { amount } },
      {
        onSuccess: () => {
          toast.success("Payment recorded");
          setPayingId(null);
          setPayAmount("");
          queryClient.invalidateQueries({ queryKey: getListFeesQueryKey(schoolId) });
          queryClient.invalidateQueries({ queryKey: getGetFeeSummaryQueryKey(schoolId) });
        },
        onError: () => toast.error("Failed to record payment"),
      }
    );
  };

  const fmt = (n: number) => `UGX ${n.toLocaleString()}`;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Fees</h1>
          <p className="text-muted-foreground mt-1">Track fee collection and student balances.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-fee"><Plus className="w-4 h-4 mr-2" /> Create Fee</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Create Fee Record</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Student</Label>
                <Select value={form.studentId} onValueChange={v => setForm({ ...form, studentId: v })}>
                  <SelectTrigger data-testid="select-fee-student"><SelectValue placeholder="Select student" /></SelectTrigger>
                  <SelectContent>
                    {students?.map(s => <SelectItem key={s.id} value={String(s.id)}>{s.firstName} {s.lastName} ({s.admissionNumber})</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required data-testid="input-fee-description" />
                </div>
                <div className="space-y-2">
                  <Label>Term</Label>
                  <Select value={form.term} onValueChange={v => setForm({ ...form, term: v })}>
                    <SelectTrigger data-testid="select-fee-term"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TERMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Amount (UGX)</Label>
                  <Input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} required placeholder="e.g. 500000" data-testid="input-fee-amount" />
                </div>
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <input
                    type="date"
                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                    value={form.dueDate}
                    onChange={e => setForm({ ...form, dueDate: e.target.value })}
                    data-testid="input-fee-duedate"
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={createFee.isPending} data-testid="button-submit-fee">
                  {createFee.isPending ? "Creating..." : "Create Fee"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Billed</CardTitle>
            <Banknote className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent><div className="text-xl font-bold">{fmt(summary?.totalBilled ?? 0)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Collected</CardTitle></CardHeader>
          <CardContent><div className="text-xl font-bold text-primary">{fmt(summary?.totalCollected ?? 0)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Outstanding</CardTitle></CardHeader>
          <CardContent><div className="text-xl font-bold text-destructive">{fmt(summary?.totalBalance ?? 0)}</div></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">Collection Rate</CardTitle></CardHeader>
          <CardContent><div className="text-xl font-bold">{summary?.collectionRate ?? 0}%</div></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Fee Records</CardTitle></CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 space-y-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : fees?.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <Banknote className="w-12 h-12 mb-3 text-muted" />
              <p>No fee records yet.</p>
            </div>
          ) : (
            <div className="relative w-full overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Student</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Description</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Term</th>
                    <th className="h-12 px-4 text-right font-medium text-muted-foreground">Amount</th>
                    <th className="h-12 px-4 text-right font-medium text-muted-foreground">Paid</th>
                    <th className="h-12 px-4 text-right font-medium text-muted-foreground">Balance</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground">Status</th>
                    <th className="h-12 px-4 text-left font-medium text-muted-foreground"></th>
                  </tr>
                </thead>
                <tbody className="[&_tr:last-child]:border-0">
                  {fees?.map(fee => (
                    <tr key={fee.id} className="border-b hover:bg-muted/50" data-testid={`row-fee-${fee.id}`}>
                      <td className="p-4 font-medium">{fee.studentName || `Student #${fee.studentId}`}</td>
                      <td className="p-4">{fee.description}</td>
                      <td className="p-4 text-muted-foreground">{fee.term}</td>
                      <td className="p-4 text-right">{fmt(fee.amount)}</td>
                      <td className="p-4 text-right text-primary">{fmt(fee.paidAmount)}</td>
                      <td className="p-4 text-right text-destructive">{fmt(fee.balance)}</td>
                      <td className="p-4">
                        <Badge variant={statusColors[fee.status] as any}>{fee.status}</Badge>
                      </td>
                      <td className="p-4">
                        {fee.status !== "paid" && (
                          payingId === fee.id ? (
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                className="h-8 w-28 text-xs"
                                placeholder="Amount"
                                value={payAmount}
                                onChange={e => setPayAmount(e.target.value)}
                                autoFocus
                                data-testid={`input-pay-amount-${fee.id}`}
                              />
                              <Button size="sm" className="h-8 text-xs" onClick={() => handlePay(fee.id)} disabled={recordPayment.isPending} data-testid={`button-confirm-pay-${fee.id}`}>Pay</Button>
                              <Button size="sm" variant="ghost" className="h-8 text-xs" onClick={() => { setPayingId(null); setPayAmount(""); }}>Cancel</Button>
                            </div>
                          ) : (
                            <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setPayingId(fee.id)} data-testid={`button-pay-${fee.id}`}>
                              <CreditCard className="w-3 h-3 mr-1" /> Pay
                            </Button>
                          )
                        )}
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
