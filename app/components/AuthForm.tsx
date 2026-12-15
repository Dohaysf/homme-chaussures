"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { site } from "@/lib/config";

type Props = {
  mode: "login" | "register";
  redirectTo: string;
};

const TITRE = "font-[family-name:var(--font-titre)]";
const inputClass =
  "mt-2 w-full border-b border-sable bg-transparent py-3 outline-none transition focus:border-noir";

export default function AuthForm({ mode, redirectTo }: Props) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const otherHref =
    (isRegister ? "/connexion" : "/inscription") +
    (redirectTo !== "/" ? `?redirect=${encodeURIComponent(redirectTo)}` : "");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(
        isRegister ? "/api/auth/register" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isRegister ? { name, email, password } : { email, password }
          ),
        }
      );

      if (res.ok) {
        router.push(redirectTo);
        router.refresh();
        return;
      }

      const data = await res.json().catch(() => ({}));
      setError(data.error || "Une erreur est survenue");
    } catch {
      setError("Impossible de joindre le serveur, réessayez");
    }

    setLoading(false);
  };

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <aside className="flex flex-col justify-between gap-10 bg-noir px-8 py-10 text-fond lg:p-16">
        <Link href="/" className={`${TITRE} text-3xl`}>{site.nom}</Link>
        <p className={`${TITRE} max-w-md text-4xl leading-tight text-laiton md:text-5xl`}>
          L’élégance se porte jusqu’au bout des pieds.
        </p>
        <Link href="/" className="text-sm text-sable hover:underline">
          ← Retour à la boutique
        </Link>
      </aside>

      <section className="flex items-center justify-center px-8 py-16">
        <div className="w-full max-w-sm">
          <h1 className={`${TITRE} text-4xl`}>
            {isRegister ? "Créer un compte" : "Connexion"}
          </h1>

          <form onSubmit={handleSubmit} className="mt-10 flex flex-col gap-6">
            {isRegister && (
              <label className="text-sm text-gris">
                Prénom et nom
                <input type="text" required autoComplete="name" value={name}
                  onChange={(e) => setName(e.target.value)} className={inputClass} />
              </label>
            )}
            <label className="text-sm text-gris">
              Adresse e-mail
              <input type="email" required autoComplete="email" value={email}
                onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </label>
            <label className="text-sm text-gris">
              Mot de passe{isRegister ? " (8 caractères minimum)" : ""}
              <input type="password" required
                minLength={isRegister ? 8 : undefined}
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)} className={inputClass} />
            </label>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button type="submit" disabled={loading}
              className="mt-2 bg-noir py-4 text-fond transition hover:bg-cuir disabled:opacity-50">
              {loading ? "Un instant..." : isRegister ? "Créer mon compte" : "Se connecter"}
            </button>
          </form>

          <p className="mt-8 text-sm text-gris">
            {isRegister ? "Déjà un compte ?" : "Pas encore de compte ?"}{" "}
            <Link href={otherHref} className="text-noir underline">
              {isRegister ? "Se connecter" : "Créer un compte"}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}


