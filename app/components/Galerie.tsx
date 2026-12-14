"use client";

import Link from "next/link";
import { useEffect, useRef, type MouseEvent, type PointerEvent } from "react";

type Item = { slug: string; name: string; image: string };

export default function Galerie({ items }: { items: Item[] }) {
  const anneau = useRef<HTMLDivElement>(null);
  const etat = useRef({ angle: 0, vitesse: 0, x: null as number | null, trajet: 0, survol: false });

  useEffect(() => {
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let image = 0;
    const tourner = () => {
      const e = etat.current;
      if (e.x === null) {
        const cible = calme || e.survol ? 0 : 0.18;
        e.vitesse += (cible - e.vitesse) * 0.04;
        e.angle += e.vitesse;
      }
      if (anneau.current) {
        anneau.current.style.transform = `translateZ(calc(var(--rayon) * -1)) rotateY(${e.angle}deg)`;
      }
      image = requestAnimationFrame(tourner);
    };
    tourner();
    return () => cancelAnimationFrame(image);
  }, []);

  if (items.length === 0) return null;

  // Au moins 8 faces : les photos sont répétées s'il y a peu de produits
  const nombre = Math.max(8, items.length);
  const faces = Array.from({ length: nombre }, (_, i) => items[i % items.length]);
  const rayon = Math.round(130 / Math.tan(Math.PI / nombre)) + 40;

  const saisir = (ev: PointerEvent) => {
    etat.current.x = ev.clientX;
    etat.current.trajet = 0;
  };
  const glisser = (ev: PointerEvent) => {
    const e = etat.current;
    if (e.x === null) return;
    const dx = ev.clientX - e.x;
    e.x = ev.clientX;
    e.trajet += Math.abs(dx);
    e.vitesse = dx * 0.25;
    e.angle += e.vitesse;
  };
  const lacher = () => {
    etat.current.x = null;
  };
  // Un glissement ne doit pas ouvrir la fiche produit
  const clic = (ev: MouseEvent) => {
    if (etat.current.trajet > 6) ev.preventDefault();
  };

  return (
    <section className="overflow-hidden bg-noir py-24 text-center text-fond">
      <h2 className="font-[family-name:var(--font-titre)] text-4xl sm:text-5xl">La galerie</h2>
      <p className="mt-6 text-sable">Faites glisser pour tourner autour de la collection.</p>

      <div
        onPointerDown={saisir}
        onPointerMove={glisser}
        onPointerUp={lacher}
        onPointerEnter={() => (etat.current.survol = true)}
        onPointerLeave={() => {
          etat.current.survol = false;
          lacher();
        }}
        className="relative mx-auto mt-10 h-[30rem] cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ perspective: "1400px" }}
      >
        <div className="absolute inset-x-0 bottom-6 mx-auto h-24 max-w-3xl rounded-full bg-laiton/30 blur-3xl" />
        <div
          ref={anneau}
          className="absolute left-1/2 top-8 h-80 w-60 -translate-x-1/2"
          style={{ transformStyle: "preserve-3d", ["--rayon" as string]: `${rayon}px` }}
        >
          {faces.map((item, i) => (
            <Link
              key={i}
              href={`/produits/${item.slug}`}
              onClick={clic}
              draggable={false}
              className="group absolute inset-0 border border-laiton/60 bg-fond p-2 [-webkit-box-reflect:below_8px_linear-gradient(transparent_65%,rgba(0,0,0,.25))] [backface-visibility:hidden]"
              style={{ transform: `rotateY(${(360 / nombre) * i}deg) translateZ(${rayon}px)` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.name} draggable={false}
                className="h-full w-full object-cover" />
              <span className="absolute inset-x-2 bottom-2 bg-noir/85 py-2 text-sm opacity-0 transition group-hover:opacity-100">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}