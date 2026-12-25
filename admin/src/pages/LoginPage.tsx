import { useState, type FormEvent } from "react";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import type { AdminUser, AuthStatus } from "../types";
import { Button, Field, Input } from "../components/UI";

export default function LoginPage({
  onAuthenticated,
}: {
  onAuthenticated: (user: AdminUser) => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<AuthStatus>("/api/admin/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      if (res.authenticated && res.user) {
        onAuthenticated(res.user);
        navigate("/admin", { replace: true });
      } else {
        setError("Authentication failed. Please check your credentials.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F7F3] px-5 py-12 text-[#202C3B]">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-[#526071] transition hover:text-[#294F78]"
        >
          <ArrowLeft size={14} />
          <span>Back to Portfolio</span>
        </Link>

        <div className="rounded-2xl border border-[#E3E0D7] bg-white p-7 shadow-[0_2px_8px_rgba(32,44,59,0.04),0_20px_40px_-20px_rgba(32,44,59,0.12)] sm:p-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#CFDCEB] bg-[#E8EEF5] text-[#294F78]">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-[#202C3B]">
                Portfolio Admin CMS
              </h1>
              <p className="text-xs text-[#526071]">
                Private sign-in for authorized administrators
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <Field label="Admin Email">
              <Input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
              />
            </Field>

            <Field label="Password">
              <Input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </Field>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-[#E3C1C1] bg-[#FBF0F0] px-3.5 py-2.5 text-xs text-[#7D2B2B]"
              >
                {error}
              </div>
            )}

            <Button type="submit" loading={loading} className="w-full py-2.5 text-sm">
              <Lock size={15} />
              <span>Sign In to Dashboard</span>
            </Button>
          </form>

          <p className="mt-6 border-t border-[#ECEAE3] pt-4 text-center text-[11px] leading-relaxed text-[#6B7785]">
            Public registration is disabled. Provision admin accounts locally via CLI (
            <code className="font-mono text-[#526071]">python -m app.cli create-admin</code>).
          </p>
        </div>
      </div>
    </div>
  );
}
