import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { MobileNav } from "./MobileNav";
import { ComposeFab } from "./ComposeFab";

interface DashboardShellProps {
  children: React.ReactNode;
  displayName?: string | null;
}

export function DashboardShell({ children, displayName }: DashboardShellProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <TopNav displayName={displayName} />
        <main className="flex-1 pb-24 lg:pb-0">{children}</main>
      </div>
      <ComposeFab />
      <MobileNav />
    </div>
  );
}
