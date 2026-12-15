
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Lien = { name: string; slug: string };

const MOTS = ["Richelieus", "Derbies", "Mocassins", "Bottines"];
const TITRE = "font-[family-name:var(--font-titre)]";

export default function Ouverture({ liens = [] }: { liens?: Lien[] }) {
  const [i, setI] = useState(0);
  const [n, setN] = useState(MOTS[0].length);
  const [efface, setEfface] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let t: ReturnType<typeof setTimeout>;

    if (!efface && n < MOTS[i].length) {
      t = setTimeout(() => setN(n + 1), 90);
    } else if (!efface) {
      t = setTimeout(() => setEfface(true), 2200);
    } else if (n > 0) {
      t = setTimeout(() => setN(n - 1), 45);
    } else {
      t = setTimeout(() => {
        setEfface(false);
        setI((k) => (k + 1) % MOTS.length);
      }, 180);
    }

    return () => clearTimeout(t);
  }, [n, efface, i]);

  return (
    <section className="relative flex min-h-[620px] h-[78svh] max-h-[850px] items-center justify-center overflow-hidden bg-[#292321] text-[#F8F5F0]">

      {/* VIDÉO */}
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/videos/ouverture1.mp4" type="video/mp4" />
      </video>

      {/* VOILE */}
      <div className="absolute inset-0 bg-[#211A18]/50" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#211A18]/60 via-transparent to-[#211A18]/30" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#292321]/60 to-transparent" />

      {/* CONTENU */}
      <div className="relative z-10 mx-auto w-full max-w-[1250px] px-6 py-20 sm:px-12">

        <div className="max-w-3xl">

          <p className="flex items-center gap-4 text-[10px] uppercase tracking-[0.35em] text-[#D4B995] sm:text-xs">
            <span className="h-px w-9 bg-[#D4B995]" />
            L'art de la chaussure masculine
          </p>

          <h1 className={`${TITRE} mt-8 text-5xl leading-[1.12] sm:text-7xl lg:text-[88px]`}>
            L'élégance
            <br />
            se porte en
            <br />
            <span className="text-[#D4B995]">
              {MOTS[i].slice(0, n)}
              <span className="ml-1 inline-block animate-pulse">|</span>
            </span>
          </h1>

          <p className="mt-7 max-w-md text-sm leading-7 text-[#E8DED2] sm:text-base">
            Cuir, daim et finitions soignées.
            Des chaussures pensées pour accompagner chaque occasion.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="#collection"
              className="bg-[#D4B995] px-8 py-4 text-[10px] font-medium uppercase tracking-[0.18em] text-[#292321] transition hover:bg-[#F8F5F0]"
            >
              Découvrir la collection
            </Link>

            <Link
              href="#histoire"
              className="border border-white/60 px-8 py-4 text-[10px] uppercase tracking-[0.18em] transition hover:bg-white hover:text-[#292321]"
            >
              Notre histoire
            </Link>
          </div>

        </div>

        {liens.length > 0 && (
          <nav
            aria-label="Catégories"
            className="mt-14 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/30 pt-6 text-[10px] uppercase tracking-[0.18em] text-[#E8DED2]"
          >
            {liens.map((l) => (
              <Link
                key={l.slug}
                href={`/?categorie=${l.slug}#collection`}
                className="transition hover:text-[#D4B995]"
              >
                {l.name}
              </Link>
            ))}
          </nav>
        )}

      </div>

      {/* INDICATEUR */}
      <div className="absolute bottom-7 right-8 hidden items-center gap-3 text-[9px] uppercase tracking-[0.25em] text-white/70 sm:flex">
        Explorer
        <span className="h-px w-10 bg-[#D4B995]" />
      </div>

    </section>
  );
}

