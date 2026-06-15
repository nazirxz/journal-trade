import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { MobileNav } from "./MobileNav";

interface DashboardShellProps {
  children: React.ReactNode;
  displayName?: string | null;
}

export function DashboardShell({ children, displayName }: DashboardShellProps) {
  return (
    <div className="flex min-h-screen" style={{ background: "var(--background)" }}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen">
        <TopNav displayName={displayName} />
        <main className="flex-1 pb-20 lg:pb-0">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
