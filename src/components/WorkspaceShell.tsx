import {
  BookOpen,
  FileBarChart2,
  FileSearch,
  Home,
  LayoutDashboard,
  Menu,
  Upload,
  Users,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type { AppRoute, ScriptProject } from "../types";

interface WorkspaceShellProps {
  activeRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  projects: ScriptProject[];
  activeProject: ScriptProject;
  onSelectProject: (id: string) => void;
  geminiConfigured: boolean | null;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ route: AppRoute; label: string; icon: typeof LayoutDashboard }> = [
  { route: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { route: "upload", label: "Script Workspace", icon: Upload },
  { route: "analysis", label: "AI Analysis", icon: FileSearch },
  { route: "viewer", label: "Script Viewer", icon: BookOpen },
  { route: "characters", label: "Characters", icon: Users },
  { route: "report", label: "Continuity Report", icon: FileBarChart2 },
];

const ROUTE_TITLES: Record<AppRoute, string> = {
  landing: "Overview",
  dashboard: "AI Dashboard",
  upload: "Script Upload & Management",
  analysis: "AI Script Analysis",
  viewer: "Interactive Script Viewer",
  characters: "Character Tracking",
  report: "Continuity Report",
};

export function WorkspaceShell({
  activeRoute,
  onNavigate,
  projects,
  activeProject,
  onSelectProject,
  geminiConfigured,
  children,
}: WorkspaceShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="h-16 px-6 flex items-center justify-between border-b border-white/[0.07]">
        <button
          type="button"
          onClick={() => handleNav("landing")}
          className="text-lg font-bold tracking-tight text-white whitespace-nowrap cursor-pointer"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Continuum
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-slate-400 hover:text-white p-1"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Workspace navigation">
        {NAV_ITEMS.map(({ route, label, icon: Icon }) => {
          const isActive = activeRoute === route;
          return (
            <button
              key={route}
              type="button"
              onClick={() => handleNav(route)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-violet-600/15 text-violet-200 border border-violet-500/30"
                  : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-white/[0.07]">
          <button
            type="button"
            onClick={() => handleNav("landing")}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Landing Page</span>
          </button>
        </div>
      </nav>

      {/* Active Script Provenance Footnote */}
      <div className="p-4 border-t border-white/[0.07] text-xs text-slate-400 space-y-1.5">
        <p className="text-slate-300 font-medium truncate">{activeProject.title}</p>
        <p>
          {activeProject.analysis.source === "gemini-live"
            ? "Gemini RAG Analysis"
            : "Sample Dataset"}
        </p>
        <p className="text-slate-500">
          {geminiConfigured === true
            ? "Live AI backend connected"
            : geminiConfigured === false
              ? "Live AI key not set · Demo active"
              : "Checking AI backend..."}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0B0D12] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r border-white/[0.07] bg-[#0D1017] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[82vw] bg-[#0D1017] border-r border-white/10 h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Workspace Header */}
        <header className="sticky top-0 z-30 h-16 bg-[#0B0D12]/85 backdrop-blur-md border-b border-white/[0.07] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-300 hover:text-white rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 whitespace-nowrap">Workspace</span>
              <span className="hidden sm:inline text-slate-600">/</span>
              <span className="font-semibold text-white truncate">
                {ROUTE_TITLES[activeRoute]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <label className="sr-only" htmlFor="active-script-select">
              Active screenplay
            </label>
            <select
              id="active-script-select"
              value={activeProject.id}
              onChange={(e) => onSelectProject(e.target.value)}
              className="bg-[#121722] border border-white/10 text-slate-200 text-xs sm:text-sm rounded-lg px-3 py-2 max-w-[180px] sm:max-w-[240px] focus:outline-none focus:border-violet-500 cursor-pointer"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#121722] text-slate-100">
                  {p.title}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => onNavigate("upload")}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Upload Script
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-7 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
