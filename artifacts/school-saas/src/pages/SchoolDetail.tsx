import { useRoute } from "wouter";
import { useGetSchool, getGetSchoolQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Phone, Mail, MapPin } from "lucide-react";

export default function SchoolDetail() {
  const [, params] = useRoute("/schools/:id");
  const schoolId = params?.id ? parseInt(params.id) : 0;

  const { data: school, isLoading, isError } = useGetSchool(schoolId, {
    query: {
      enabled: !!schoolId,
      queryKey: getGetSchoolQueryKey(schoolId)
    }
  });

  if (isLoading) {
    return <div className="space-y-6">
      <Skeleton className="h-10 w-1/3" />
      <Skeleton className="h-64 w-full" />
    </div>;
  }

  if (isError || !school) {
    return <div className="text-destructive">Failed to load school details.</div>;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <Building2 className="w-8 h-8 text-primary" />
            {school.name}
          </h1>
          <div className="flex gap-2 mt-2">
            <Badge variant={school.status === 'active' ? 'default' : 'secondary'}>{school.status}</Badge>
            <Badge variant="outline" className="capitalize">{school.plan} Plan</Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <span>{school.email || "N/A"}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-muted-foreground" />
              <span>{school.phone || "N/A"}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span>{school.address || "N/A"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Subscription Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center text-sm border-b pb-2">
              <span className="text-muted-foreground">Monthly Fee</span>
              <span className="font-medium">UGX {school.monthlyFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center text-sm border-b pb-2">
              <span className="text-muted-foreground">Joined At</span>
              <span className="font-medium">{new Date(school.createdAt).toLocaleDateString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
