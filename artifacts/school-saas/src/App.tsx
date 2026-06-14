import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import NotFound from "@/pages/not-found";
import SaasOverview from "@/pages/SaasOverview";
import SchoolDashboard from "@/pages/SchoolDashboard";
import SchoolsList from "@/pages/SchoolsList";
import SchoolDetail from "@/pages/SchoolDetail";
import StudentsList from "@/pages/StudentsList";
import StaffList from "@/pages/StaffList";
import ClassesList from "@/pages/ClassesList";
import AttendancePage from "@/pages/AttendancePage";
import FeesPage from "@/pages/FeesPage";
import GradesPage from "@/pages/GradesPage";
import NotificationsPage from "@/pages/NotificationsPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={SaasOverview} />
        <Route path="/schools" component={SchoolsList} />
        <Route path="/schools/:id" component={SchoolDetail} />
        <Route path="/dashboard" component={SchoolDashboard} />
        <Route path="/students" component={StudentsList} />
        <Route path="/staff" component={StaffList} />
        <Route path="/classes" component={ClassesList} />
        <Route path="/attendance" component={AttendancePage} />
        <Route path="/fees" component={FeesPage} />
        <Route path="/grades" component={GradesPage} />
        <Route path="/notifications" component={NotificationsPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster richColors position="top-right" />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
