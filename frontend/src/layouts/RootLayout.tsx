import { Outlet } from "react-router-dom";

export default function RootLayout() {
  return (
    <div className="relative min-h-screen text-white">
      {/* Global background */}
      <div
        className="fixed inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/bg.jpg')",
        }}
      />

      {/* Global overlay */}
      <div className="fixed inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/70" />

      {/* Page content */}
      <div className="relative z-10 min-h-screen">
        <Outlet />
      </div>
    </div>
  );
}
