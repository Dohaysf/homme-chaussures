"use client";

import { useEffect, useRef } from "react";
import { site } from "@/lib/config";

const CSS = `
.lm-pan { position: fixed; left: 0; width: 100%; height: 50.5%; background: var(--color-noir); z-index: 100; pointer-events: none; }
.lm-haut { top: 0; border-bottom: 1px solid var(--color-laiton); animation: lm-haut 1s cubic-bezier(.77,0,.18,1) 1.5s forwards; }
.lm-bas { bottom: 0; animation: lm-bas 1s cubic-bezier(.77,0,.18,1) 1.5s forwards; }
.lm-nom { position: fixed; inset: 0; z-index: 101; display: grid; place-items: center; pointer-events: none; font-family: var(--font-titre); font-size: clamp(2.5rem, 8vw, 6rem); color: transparent; background: linear-gradient(100deg, #7d6436 30%, #fff2cc 50%, #7d6436 70%) 100% 0 / 250% 100%; -webkit-background-clip: text; background-clip: text; animation: lm-nom 2s ease forwards; }
.lm-halo { position: fixed; left: 0; top: 0; width: 420px; height: 420px; margin: -210px 0 0 -210px; border-radius: 50%; pointer-events: none; z-index: 45; background: radial-gradient(circle, rgba(232,205,140,.22), transparent 65%); transition: transform .35s ease-out; transform: translate(-500px,-500px); }
.lm-grain { position: fixed; bottom: -10px; border-radius: 50%; pointer-events: none; z-index: 44; background: #d8bf8a; box-shadow: 0 0 10px 3px rgba(196,164,106,.55); animation: lm-monte linear infinite; opacity: 0; }
@keyframes lm-haut { to { transform: translateY(-101%); visibility: hidden; } }
@keyframes lm-bas { to { transform: translateY(101%); visibility: hidden; } }
@keyframes lm-nom { 0% { opacity: 0; letter-spacing: .3em; } 30% { opacity: 1; } 75% { opacity: 1; background-position: 0 0; letter-spacing: .02em; } 100% { opacity: 0; visibility: hidden; background-position: 0 0; } }
@keyframes lm-monte { 0% { transform: translate(0,0); opacity: 0; } 15% { opacity: .8; } 100% { transform: translate(40px,-105vh); opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .lm-pan, .lm-nom, .lm-grain, .lm-halo { display: none; } }
@media (hover: none) { .lm-halo { display: none; } }
`;

export default function Lumiere() {
  const halo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const suivre = (e: PointerEvent) => {
      if (halo.current) {
        halo.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      }
    };
    window.addEventListener("pointermove", suivre);
    return () => window.removeEventListener("pointermove", suivre);
  }, []);

  return (
    <div aria-hidden="true">
      <style>{CSS}</style>
      <div className="lm-pan lm-haut" />
      <div className="lm-pan lm-bas" />
      <div className="lm-nom">{site.nom}</div>
      <div ref={halo} className="lm-halo" />
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} className="lm-grain"
          style={{
            left: `${(i * 37) % 100}%`,
            width: 2 + (i % 3),
            height: 2 + (i % 3),
            animationDuration: `${10 + (i % 7) * 2}s`,
            animationDelay: `${(i * 1.3) % 11}s`,
          }} />
      ))}
    </div>
  );
}


