import { lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { Navigate, Route, Routes } from "react-router-dom";

import { PortfolioProvider } from "./context/PortfolioContext";
import RootLayout from "./layouts/RootLayout";
import Home from "./pages/Home";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import Resume from "./pages/Resume";

const AdminApp = lazy(() => import("@admin/AdminApp"));

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        <Routes>
          <Route
            path="/admin/*"
            element={
              <Suspense
                fallback={
                  <div className="flex min-h-screen items-center justify-center bg-[#F8F7F3] text-sm text-[#526071]">
                    Loading Admin CMS…
                  </div>
                }
              >
                <AdminApp />
              </Suspense>
            }
          />
          <Route element={<RootLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetail />} />
            <Route path="/resume" element={<Resume />} />
            <Route path="/about" element={<Navigate to="/#about" replace />} />
            <Route path="/contact" element={<Navigate to="/#contact" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </PortfolioProvider>
    </MotionConfig>
  );
}
