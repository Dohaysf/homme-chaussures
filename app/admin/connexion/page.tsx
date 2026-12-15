"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    setLoading(false);

    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || "Erreur de connexion");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f5f2] px-6">
      <div className="w-full max-w-sm rounded-sm bg-white p-8 shadow-[0_4px_24px_rgba(196,135,126,0.12)]">
        <p className="text-center font-serif text-2xl text-[#85652f]">
          Admin
        </p>
        <p className="mt-1 text-center text-xs uppercase tracking-widest text-[#5b6270]">
          Connexion
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-sm border border-[#e4e1da] bg-[#f6f5f2] px-5 py-3 text-sm outline-none focus:border-[#0f1a2e]"
          />
          <input
            type="password"
            required
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-sm border border-[#e4e1da] bg-[#f6f5f2] px-5 py-3 text-sm outline-none focus:border-[#0f1a2e]"
          />

          {error && (
            <p className="text-center text-xs text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 rounded-full bg-[#0f1a2e] py-3 text-sm uppercase tracking-widest text-white transition hover:bg-[#85652f] disabled:opacity-50"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}


