import { Link, useLocation } from "wouter";
import { 
  Building2, 
  Users, 
  LayoutDashboard, 
  UserCircle, 
  GraduationCap, 
  CalendarCheck, 
  Banknote, 
  FileText, 
  MessageSquare,
  LogOut
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: React.ReactNode;
}

const SAAS_LINKS = [
  { href: "/", label: "SaaS Overview", icon: LayoutDashboard },
  { href: "/schools", label: "Schools", icon: Building2 },
];

const SCHOOL_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/students", label: "Students", icon: Users },
  { href: "/staff", label: "Staff", icon: UserCircle },
  { href: "/classes", label: "Classes", icon: GraduationCap },
  { href: "/attendance", label: "Attendance", icon: CalendarCheck },
  { href: "/fees", label: "Fees", icon: Banknote },
  { href: "/grades", label: "Grades", icon: FileText },
  { href: "/notifications", label: "Notifications", icon: MessageSquare },
];

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans">
      <aside className="w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border flex flex-col fixed inset-y-0 z-10">
        <div className="p-6 border-b border-sidebar-border">
          <h1 className="text-2xl font-bold tracking-tight text-sidebar-primary-foreground">EduManage</h1>
          <p className="text-xs text-sidebar-foreground/70 mt-1 uppercase tracking-wider font-semibold">Admin Control</p>
        </div>
        
        <div className="flex-1 overflow-y-auto py-6 flex flex-col gap-8">
          <div className="px-4">
            <h2 className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-3 px-2">Platform</h2>
            <nav className="flex flex-col gap-1">
              {SAAS_LINKS.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer",
                      location === link.href 
                        ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                        : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
                    )}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </div>
                </Link>
              ))}
            </nav>
          </div>

          <div className="px-4">
            <h2 className="text-xs font-semibold text-sidebar-foreground/50 uppercase tracking-wider mb-3 px-2">Demo School (ID: 1)</h2>
            <nav className="flex flex-col gap-1">
              {SCHOOL_LINKS.map((link) => (
                <Link key={link.href} href={link.href}>
                  <div
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer",
                      location === link.href 
                        ? "bg-sidebar-accent text-sidebar-accent-foreground" 
                        : "hover:bg-sidebar-accent/50 text-sidebar-foreground/80 hover:text-sidebar-foreground"
                    )}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </div>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </aside>

      <main className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="h-16 border-b bg-card flex items-center justify-end px-8 sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
              A
            </div>
            <span className="text-sm font-medium">Administrator</span>
          </div>
        </header>
        <div className="flex-1 p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
