import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListNotifications,
  getListNotificationsQueryKey,
  useSendNotification,
  useListClasses,
  getListClassesQueryKey,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Send, MessageSquare, CheckCircle, XCircle } from "lucide-react";
import { toast } from "sonner";

const statusColors: Record<string, string> = { sent: "default", pending: "secondary", failed: "destructive" };
const statusIcons: Record<string, React.ReactNode> = {
  sent: <CheckCircle className="w-3 h-3" />,
  failed: <XCircle className="w-3 h-3" />,
};

export default function NotificationsPage() {
  const schoolId = 1;
  const queryClient = useQueryClient();
  const [message, setMessage] = useState("");
  const [recipientType, setRecipientType] = useState<"all_parents" | "class_parents" | "individual">("all_parents");
  const [classId, setClassId] = useState("");

  const { data: notifications, isLoading } = useListNotifications(schoolId, {
    query: { queryKey: getListNotificationsQueryKey(schoolId) },
  });
  const { data: classes } = useListClasses(schoolId, { query: { queryKey: getListClassesQueryKey(schoolId) } });
  const sendNotification = useSendNotification();

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) { toast.error("Message cannot be empty"); return; }
    sendNotification.mutate(
      {
        schoolId,
        data: {
          message,
          recipientType,
          classId: recipientType === "class_parents" && classId ? parseInt(classId) : undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("SMS notification sent");
          queryClient.invalidateQueries({ queryKey: getListNotificationsQueryKey(schoolId) });
          setMessage("");
          setRecipientType("all_parents");
          setClassId("");
        },
        onError: () => toast.error("Failed to send notification"),
      }
    );
  };

  const labelMap: Record<string, string> = {
    all_parents: "All Parents",
    class_parents: "Class Parents",
    individual: "Individual",
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">SMS Notifications</h1>
        <p className="text-muted-foreground mt-1">Communicate with parents via SMS.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader><CardTitle className="flex items-center gap-2"><Send className="w-4 h-4" /> Compose Message</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSend} className="space-y-4">
              <div className="space-y-2">
                <Label>Recipients</Label>
                <Select value={recipientType} onValueChange={(v: any) => setRecipientType(v)}>
                  <SelectTrigger data-testid="select-recipient-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all_parents">All Parents</SelectItem>
                    <SelectItem value="class_parents">Class Parents</SelectItem>
                    <SelectItem value="individual">Individual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {recipientType === "class_parents" && (
                <div className="space-y-2">
                  <Label>Select Class</Label>
                  <Select value={classId} onValueChange={setClassId}>
                    <SelectTrigger data-testid="select-notification-class"><SelectValue placeholder="Choose class" /></SelectTrigger>
                    <SelectContent>
                      {classes?.map(c => <SelectItem key={c.id} value={String(c.id)}>{c.name}{c.stream ? ` ${c.stream}` : ""}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Type your message to parents..."
                  rows={5}
                  className="resize-none"
                  data-testid="textarea-notification-message"
                />
                <p className="text-xs text-muted-foreground text-right">{message.length} characters</p>
              </div>

              <Button type="submit" className="w-full" disabled={sendNotification.isPending} data-testid="button-send-notification">
                <Send className="w-4 h-4 mr-2" />
                {sendNotification.isPending ? "Sending..." : "Send SMS"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Sent Messages</CardTitle></CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 w-full" />)}</div>
            ) : notifications?.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
                <MessageSquare className="w-10 h-10 mb-3 text-muted" />
                <p>No notifications sent yet.</p>
              </div>
            ) : (
              <div className="divide-y">
                {[...(notifications ?? [])].reverse().map(n => (
                  <div key={n.id} className="p-4 hover:bg-muted/50 transition-colors" data-testid={`card-notification-${n.id}`}>
                    <div className="flex justify-between items-start gap-3">
                      <p className="text-sm leading-relaxed flex-1">{n.message}</p>
                      <Badge variant={statusColors[n.status] as any} className="flex items-center gap-1 shrink-0">
                        {statusIcons[n.status]}
                        {n.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span>{labelMap[n.recipientType]}</span>
                      <span>{n.recipientCount} recipients</span>
                      <span>{n.sentAt ? new Date(n.sentAt).toLocaleString() : new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
