
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Item = {
  slug: string;
  name: string;
  image: string;
};

export default function Galerie({ items }: { items: Item[] }) {
  const anneau = useRef<HTMLDivElement>(null);
  const angle = useRef(0);
  const animation = useRef<number | null>(null);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const vitesse = useRef(0);
  const [active, setActive] = useState(0);

  const selection = items.slice(0, 8);
  const total = selection.length;

  useEffect(() => {
    if (total === 0) return;

    let previous = 0;

    const tourner = (time: number) => {
      const delta = previous ? Math.min(time - previous, 40) : 16;
      previous = time;

      if (!dragging.current) {
        angle.current += vitesse.current || delta * 0.008;
        vitesse.current *= 0.96;

        if (Math.abs(vitesse.current) < 0.005) {
          vitesse.current = 0;
        }
      }

      if (anneau.current) {
        anneau.current.style.transform =
          `translate(-50%, -50%) rotateY(${angle.current}deg)`;
      }

      animation.current = requestAnimationFrame(tourner);
    };

    animation.current = requestAnimationFrame(tourner);

    return () => {
      if (animation.current) cancelAnimationFrame(animation.current);
    };
  }, [total]);

  if (total === 0) return null;

  const rayon = total === 1 ? 0 : total === 2 ? 190 :
    Math.max(220, Math.min(340, 210 / (2 * Math.tan(Math.PI / total)) + 75));

  const commencer = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    lastX.current = e.clientX;
    vitesse.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const deplacer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;

    const mouvement = e.clientX - lastX.current;
    angle.current += mouvement * 0.55;
    vitesse.current = mouvement * 0.12;
    lastX.current = e.clientX;
  };

  const terminer = () => {
    dragging.current = false;
  };

  return (
    <section className="relative overflow-hidden bg-[#F8F5F0] py-20 sm:py-28">

      {/* Lumières décoratives */}
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#B99A79]/10 blur-[100px]" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-[#542D32]/10 blur-[100px]" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-10">

        <div className="mb-8 flex items-end justify-between border-b border-[#D8C6B4] pb-6">
          <div>
            <p className="mb-3 text-[9px] uppercase tracking-[0.35em] text-[#A17C5C]">
              L'art de l'élégance
            </p>

            <h2 className="font-[family-name:var(--font-titre)] text-4xl text-[#542D32] sm:text-5xl">
              Une collection en mouvement
            </h2>

            <p className="mt-3 text-xs tracking-wide text-[#81766D]">
              Découvrez chaque détail, sous tous les angles.
            </p>
          </div>

          <span className="hidden text-[10px] uppercase tracking-[0.2em] text-[#A17C5C] sm:block">
            Collection exclusive
          </span>
        </div>

        {/* Galerie 3D */}
        <div
          className="relative mx-auto h-[430px] w-full max-w-[1100px] cursor-grab select-none touch-pan-y active:cursor-grabbing sm:h-[530px]"
          style={{ perspective: "1200px" }}
          onPointerDown={commencer}
          onPointerMove={deplacer}
          onPointerUp={terminer}
          onPointerCancel={terminer}
        >
          {/* Halo central */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#B99A79]/15 blur-[65px] sm:h-96 sm:w-96" />

          {/* Anneau */}
          <div
            ref={anneau}
            className="absolute left-1/2 top-1/2 h-0 w-0"
            style={{
              transformStyle: "preserve-3d",
              transform: "translate(-50%, -50%)",
            }}
          >
            {selection.map((item, index) => {
              const rotation = (360 / total) * index;

              return (
                <Link
                  key={item.slug}
                  href={`/produits/${item.slug}`}
                  draggable={false}
                  onClick={(e) => {
                    if (Math.abs(vitesse.current) > 0.5) {
                      e.preventDefault();
                    }
                  }}
                  className="group absolute left-1/2 top-1/2 block"
                  style={{
                    width: "clamp(170px, 23vw, 245px)",
                    height: "clamp(235px, 32vw, 330px)",
                    marginLeft: "clamp(-122px, -11.5vw, -85px)",
                    marginTop: "clamp(-165px, -16vw, -117px)",
                    transform: `rotateY(${rotation}deg) translateZ(${rayon}px)`,
                    transformStyle: "preserve-3d",
                    backfaceVisibility: "hidden",
                  }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-sm border border-[#B99A79]/50 bg-[#E8DED2] shadow-[0_20px_55px_rgba(41,35,33,0.22)] transition-all duration-500 group-hover:-translate-y-3 group-hover:shadow-[0_28px_65px_rgba(84,45,50,0.3)]">

                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized
                      draggable={false}
                      sizes="245px"
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-[#292321]/85 via-transparent to-transparent" />

                    <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                      <span className="mb-2 block text-[8px] uppercase tracking-[0.3em] text-[#D8B990]">
                        Pièce sélectionnée
                      </span>

                      <p className="font-[family-name:var(--font-titre)] text-xl sm:text-2xl">
                        {item.name}
                      </p>

                      <p className="mt-2 text-[8px] uppercase tracking-[0.2em] text-white/75">
                        Découvrir la paire ↗
                      </p>
                    </div>

                    <div className="pointer-events-none absolute inset-2 border border-white/25" />
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Socle décoratif */}
          <div className="pointer-events-none absolute bottom-4 left-1/2 h-12 w-[65%] -translate-x-1/2 rounded-[50%] border border-[#B99A79]/50 bg-gradient-to-r from-transparent via-[#B99A79]/20 to-transparent shadow-[0_15px_40px_rgba(84,45,50,0.12)] blur-[1px] sm:bottom-7" />

          <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 text-[8px] uppercase tracking-[0.4em] text-[#98745D]">
            Rotation 360°
          </div>
        </div>

        {/* Indication */}
        <div className="mt-5 flex items-center justify-center gap-3 text-[9px] uppercase tracking-[0.22em] text-[#81766D]">
          <span className="h-px w-8 bg-[#B99A79]" />
          Faites glisser pour explorer
          <span className="h-px w-8 bg-[#B99A79]" />
        </div>

        <div className="mt-7 text-center">
          <Link
            href="#collection"
            className="inline-block border border-[#542D32] px-8 py-3 text-[9px] uppercase tracking-[0.22em] text-[#542D32] transition-all duration-300 hover:bg-[#542D32] hover:text-[#F8F5F0]"
          >
            Toute la collection
          </Link>
        </div>

      </div>
    </section>
  );
}

