"use client";

import { useEffect, useState, type FormEvent } from "react";
import { site } from "@/lib/config";

type Avis = { id: string; name: string; message: string; rating: number };

const TITRE = "font-[family-name:var(--font-titre)]";
const champ = "w-full border-b border-sable bg-transparent py-3 outline-none focus:border-noir";

export default function HistoireAvis() {
  const [avis, setAvis] = useState<Avis[]>([]);
  const [etat, setEtat] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    fetch("/api/avis")
      .then((r) => (r.ok ? r.json() : []))
      .then(setAvis)
      .catch(() => setAvis([]));
  }, []);

  const envoyer = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setEnvoi(true);
    try {
      const res = await fetch("/api/avis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const data = await res.json();
      if (res.ok) {
        form.reset();
        setEtat("Merci ! Votre avis sera publié après vérification.");
      } else setEtat(data.error);
    } catch {
      setEtat("Envoi impossible, réessayez.");
    }
    setEnvoi(false);
  };

  return (
    <>
      {/* HISTOIRE : adaptez ce texte à votre vraie histoire */}
      <section id="histoire" className="mx-auto max-w-3xl px-6 py-28 text-center">
        <h2 className={`${TITRE} text-4xl sm:text-5xl`}>Notre histoire</h2>
        <p className="mt-8 text-lg leading-relaxed text-gris">
          {site.nom} est née d’une idée simple : une belle paire de chaussures change
          l’allure d’un homme, et la confiance avec laquelle il avance.
        </p>
        <p className="mt-5 text-lg leading-relaxed text-gris">
          Nous choisissons des modèles sobres, faits pour accompagner le bureau,
          les grandes occasions et le week-end.
        </p>
      </section>

      <section id="avis" className="bg-sable px-6 py-28">
        <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-2">
          <div>
            <h2 className={`${TITRE} text-4xl sm:text-5xl`}>Vos avis</h2>
            {avis.length === 0 && <p className="mt-8 text-gris">Soyez le premier à donner votre avis.</p>}
            <div className="mt-8 space-y-4">
              {avis.map((a) => (
                <figure key={a.id} className="bg-fond p-6">
                  <p className="text-cuir" aria-label={`${a.rating} sur 5`}>
                    {"★".repeat(a.rating)}{"☆".repeat(5 - a.rating)}
                  </p>
                  <blockquote className="mt-3">{a.message}</blockquote>
                  <figcaption className={`${TITRE} mt-4`}>{a.name}</figcaption>
                </figure>
              ))}
            </div>
          </div>

          <form onSubmit={envoyer} className="flex flex-col gap-5 self-start bg-fond p-8">
            <p className={`${TITRE} text-2xl`}>Laissez une remarque</p>
            <input name="name" required minLength={2} maxLength={60} placeholder="Votre nom" className={champ} />
            <select name="rating" defaultValue="5" aria-label="Note" className={champ}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} étoile{n > 1 ? "s" : ""}</option>
              ))}
            </select>
            <textarea name="message" required minLength={5} maxLength={600} rows={4}
              placeholder="Votre message" className={champ} />
            <input name="site" tabIndex={-1} autoComplete="off" className="hidden" />
            <button type="submit" disabled={envoi} className="bg-noir py-4 text-fond hover:bg-cuir disabled:opacity-50">
              {envoi ? "Envoi..." : "Envoyer mon avis"}
            </button>
            {etat && <p role="status" className="text-sm text-cuir">{etat}</p>}
          </form>
        </div>
      </section>
    </>
  );
}


