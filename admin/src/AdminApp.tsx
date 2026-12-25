import { useCallback, useEffect, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Briefcase,
  ChevronRight,
  ExternalLink,
  FileText,
  FolderGit2,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCog,
  Wrench,
  X,
} from "lucide-react";
import { apiRequest } from "./api";
import type { AdminUser, AuthStatus } from "./types";
import { ToastBanner } from "./components/UI";
import LoginPage from "./pages/LoginPage";
import OverviewPanel from "./pages/OverviewPanel";
import ProfileSectionsPanel from "./pages/ProfileSectionsPanel";
import ProjectsPanel from "./pages/ProjectsPanel";
import SkillsPanel from "./pages/SkillsPanel";
import CareerPanel from "./pages/CareerPanel";
import ResumesPanel from "./pages/ResumesPanel";
import InboxPanel from "./pages/InboxPanel";
import AnalyticsPanel from "./pages/AnalyticsPanel";

const NAV_TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile & Settings", icon: UserCog },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "career", label: "Career & Certs", icon: Briefcase },
  { id: "resumes", label: "Resumes", icon: FileText },
  { id: "inbox", label: "Contact Inbox", icon: Inbox },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
] as const;

function AdminDashboardShell({
  user,
  onSignedOut,
}: {
  user: AdminUser;
  onSignedOut: () => void;
}) {
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const navigate = useNavigate();

  const notify = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 3600);
  }, []);

  const handleLogout = async () => {
    try {
      await apiRequest("/api/admin/auth/logout", { method: "POST" });
    } finally {
      onSignedOut();
      navigate("/admin/login", { replace: true });
    }
  };

  const currentTabLabel = NAV_TABS.find((t) => t.id === activeTab)?.label ?? "Overview";

  return (
    <div className="min-h-screen bg-[#F8F7F3] text-[#202C3B] lg:flex">
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-[#202C3B]/35 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#E3E0D7] bg-white transition-transform lg:static lg:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E3E0D7] px-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#CFDCEB] bg-[#E8EEF5] font-display text-xs font-bold text-[#294F78]">
              AP
            </span>
            <div>
              <p className="font-display text-sm font-bold text-[#202C3B]">Portfolio CMS</p>
              <p className="font-mono text-[10px] text-[#526071]">Admin Console</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="text-[#526071] hover:text-[#202C3B] lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setMobileNavOpen(false);
                }}
                aria-current={active ? "page" : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-[#E8EEF5] text-[#294F78]"
                    : "text-[#526071] hover:bg-[#F8F7F3] hover:text-[#202C3B]"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E3E0D7] p-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#D4D0C5] bg-[#F8F7F3] px-3 py-2 text-xs font-medium text-[#202C3B] transition hover:border-[#294F78]/45 hover:text-[#294F78]"
          >
            <ExternalLink size={13} />
            <span>View Live Portfolio</span>
          </a>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E3E0D7] bg-white/95 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-[#E3E0D7] bg-[#F8F7F3] p-2 text-[#202C3B] lg:hidden"
            >
              <Menu size={18} />
            </button>
            <div className="flex items-center gap-1.5 text-xs text-[#526071]">
              <span className="hidden sm:inline">Admin</span>
              <ChevronRight size={13} className="hidden sm:inline text-[#9AA5B1]" />
              <span className="font-semibold text-[#202C3B]">{currentTabLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-[#202C3B]">{user.full_name}</p>
              <p className="font-mono text-[10px] text-[#526071]">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D0C5] bg-white px-3 py-1.5 text-xs font-medium text-[#202C3B] transition hover:border-[#E3C1C1] hover:bg-[#FBF0F0] hover:text-[#8A2C2C]"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-5 sm:p-8">
          {activeTab === "overview" && <OverviewPanel onNavigate={setActiveTab} />}
          {activeTab === "profile" && <ProfileSectionsPanel notify={notify} />}
          {activeTab === "projects" && <ProjectsPanel notify={notify} />}
          {activeTab === "skills" && <SkillsPanel notify={notify} />}
          {activeTab === "career" && <CareerPanel notify={notify} />}
          {activeTab === "resumes" && <ResumesPanel notify={notify} />}
          {activeTab === "inbox" && <InboxPanel notify={notify} />}
          {activeTab === "analytics" && <AnalyticsPanel />}
        </main>
      </div>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default function AdminApp() {
  const [auth, setAuth] = useState<AuthStatus | null>(null);

  useEffect(() => {
    apiRequest<AuthStatus>("/api/admin/auth/me")
      .then(setAuth)
      .catch(() => setAuth({ authenticated: false, user: null }));
  }, []);

  if (!auth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F3] text-sm text-[#526071]">
        Checking session…
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="login"
        element={
          auth.authenticated && auth.user ? (
            <Navigate to="/admin" replace />
          ) : (
            <LoginPage onAuthenticated={(user) => setAuth({ authenticated: true, user })} />
          )
        }
      />
      <Route
        path="*"
        element={
          auth.authenticated && auth.user ? (
            <AdminDashboardShell
              user={auth.user}
              onSignedOut={() => setAuth({ authenticated: false, user: null })}
            />
          ) : (
            <Navigate to="/admin/login" replace />
          )
        }
      />
    </Routes>
  );
}
