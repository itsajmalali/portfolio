import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { usePortfolio } from "../context/PortfolioContext";

export default function RootLayout() {
  const { pathname, hash } = useLocation();
  const { loading, error } = usePortfolio();

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
      return () => window.clearTimeout(timer);
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname, hash]);

  return (
    <div className="relative min-h-screen bg-[#F8F7F3] text-[#202C3B]">
      <Navbar />
      <main id="main-content" className="relative">
        {loading && (
          <div className="mx-auto max-w-5xl px-5 py-4 text-sm text-[#526071]" role="status">
            Loading portfolio…
          </div>
        )}
        {error && (
          <div className="mx-auto max-w-5xl px-5 py-4" role="alert">
            <p className="rounded-lg border border-[#D8B7B7] bg-[#FFF5F5] px-4 py-3 text-sm text-[#7A3030]">
              {error}
            </p>
          </div>
        )}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
