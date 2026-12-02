import { useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ErrorMessage } from "../components/Feedback";
import { useAuth } from "../context/AuthContext";

// Version minimale pour travailler : Jean Philippe fournira la page finale (mêmes data-testid).
export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connexion impossible");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <form onSubmit={onSubmit} className="card w-full max-w-sm space-y-3">
        <h1 className="text-xl font-semibold text-brand">Livr'Saclay</h1>
        <label className="block text-sm">
          Adresse e-mail universitaire
          <input data-testid="login-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input mt-1" />
        </label>
        <label className="block text-sm">
          Mot de passe
          <input data-testid="login-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="input mt-1" />
        </label>
        <ErrorMessage message={error} />
        <button data-testid="login-submit" type="submit" disabled={busy} className="btn-primary w-full">
          Se connecter
        </button>
      </form>
    </div>
  );
}
