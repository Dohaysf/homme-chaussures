"use client";

import { useState } from "react";

const CSS = `
@supports (animation-timeline: view()) {
  .fm-cadre { animation: fm-ouvre linear both; animation-timeline: view(); animation-range: entry 5% cover 38%; }
  .fm-cadre video { animation: fm-zoom linear both; animation-timeline: view(); animation-range: entry 0% cover 60%; }
}
@keyframes fm-ouvre { from { clip-path: inset(22% 22% 22% 22%); } to { clip-path: inset(0); } }
@keyframes fm-zoom { from { transform: scale(1.3); } to { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .fm-cadre, .fm-cadre video { animation: none; } }
`;

export default function Film() {
  const [present, setPresent] = useState(true);
  if (!present) return null; // pas de vidéo : la section disparaît

  return (
    <section id="film" className="bg-noir px-6 pb-28 pt-10 text-center text-fond">
      <style>{CSS}</style>
      <p className="text-sm uppercase tracking-[0.35em] text-laiton">Le film</p>
      <h2 className="mt-4 font-[family-name:var(--font-titre)] text-4xl sm:text-5xl">Le pas assuré</h2>

      <div className="fm-cadre relative mx-auto mt-12 aspect-video max-w-5xl overflow-hidden border border-laiton/60">
        <video autoPlay muted loop playsInline preload="metadata" aria-hidden="true"
          className="h-full w-full object-cover">
          <source src="/videos/ouverture.mp4" type="video/mp4" onError={() => setPresent(false)} />
        </video>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-noir/70 via-transparent to-noir/20" />
        <span aria-hidden="true" className="absolute left-3 top-3 h-6 w-6 border-l-2 border-t-2 border-laiton" />
        <span aria-hidden="true" className="absolute right-3 top-3 h-6 w-6 border-r-2 border-t-2 border-laiton" />
        <span aria-hidden="true" className="absolute bottom-3 left-3 h-6 w-6 border-b-2 border-l-2 border-laiton" />
        <span aria-hidden="true" className="absolute bottom-3 right-3 h-6 w-6 border-b-2 border-r-2 border-laiton" />
      </div>
    </section>
  );
}

