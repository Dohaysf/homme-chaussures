"use client";

import Link from "next/link";
import type { PointerEvent } from "react";

// Le chemin de votre photo sans arrière-plan (sans « public »)
const PHOTO = "/products/MOcassinnn.png";

const CSS = `
.fs-scene { perspective: 1100px; }
.fs-tilt { transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform .5s cubic-bezier(.2,.7,.2,1); transform-style: preserve-3d; }
.fs-enter { animation: fs-enter 1.8s cubic-bezier(.16,.84,.24,1) both; }
.fs-float { animation: fs-float 7s ease-in-out 1.8s infinite; }
.fs-shine {
  background: linear-gradient(110deg, transparent 40%, rgba(255,244,214,.55) 50%, transparent 60%) no-repeat;
  background-size: 260% 100%; background-position: 130% 0; mix-blend-mode: soft-light;
  -webkit-mask: url(${PHOTO}) center / contain no-repeat; mask: url(${PHOTO}) center / contain no-repeat;
  animation: fs-shine 6s ease-in-out 2s infinite;
}
.fs-ring { position: absolute; left: 50%; top: 68%; border-radius: 50%; border: 1px solid rgba(196,164,106,.55); transform: translate(-50%,-50%) rotateX(76deg); }
.fs-orbit { position: absolute; inset: -1px; animation: fs-orbit 9s linear infinite; }
.fs-orbit::after { content: ""; position: absolute; left: 50%; top: -5px; width: 10px; height: 10px; border-radius: 50%; background: #e8d3a0; box-shadow: 0 0 18px 6px rgba(232,211,160,.6); }
.fs-shadow { animation: fs-shadow 7s ease-in-out 1.8s infinite; }
@keyframes fs-enter { from { opacity: 0; filter: blur(14px); transform: translate3d(0,120px,-300px) rotateY(-55deg) rotateZ(-14deg); } to { opacity: 1; filter: blur(0); transform: none; } }
@keyframes fs-float { 0%,100% { transform: translate3d(0,0,0) rotateY(0) rotateZ(0); } 50% { transform: translate3d(0,-26px,70px) rotateY(12deg) rotateZ(-3deg); } }
@keyframes fs-shine { 0% { background-position: 130% 0; } 45%,100% { background-position: -30% 0; } }
@keyframes fs-orbit { to { transform: rotate(360deg); } }
@keyframes fs-shadow { 0%,100% { transform: scale(1); opacity: .7; } 50% { transform: scale(.72); opacity: .35; } }
@media (prefers-reduced-motion: reduce) {
  .fs-enter, .fs-float, .fs-orbit, .fs-shadow { animation: none; }
  .fs-shine { display: none; }
}
`;

export default function FloatingShoe({ href = "#collection" }: { href?: string }) {
  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${x * 26}deg`);
    e.currentTarget.style.setProperty("--rx", `${-y * 16}deg`);
  };

  const reset = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <div onPointerMove={tilt} onPointerLeave={reset}
      className="fs-scene relative flex min-h-[34rem] items-center justify-center overflow-hidden px-6 py-16">
      <style>{CSS}</style>
      <div aria-hidden="true" className="absolute h-[28rem] w-[28rem] rounded-full bg-laiton/20 blur-3xl" />
      <div aria-hidden="true" className="fs-ring h-[26rem] w-[26rem] max-w-[90%]">
        <div className="fs-orbit" />
      </div>
      <div aria-hidden="true" className="fs-ring h-[33rem] w-[33rem] max-w-[100%] opacity-40" />

      <div className="fs-tilt relative w-full max-w-xl">
        <Link href={href} className="block">
          <div className="fs-enter">
            <div className="fs-float relative aspect-square">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PHOTO} alt="Paire de mocassins pour homme"
                className="h-full w-full object-contain drop-shadow-2xl" />
              <div aria-hidden="true" className="fs-shine absolute inset-0" />
            </div>
          </div>
        </Link>
        <div aria-hidden="true" className="fs-shadow mx-auto h-5 w-2/3 rounded-full bg-black blur-xl" />
      </div>
    </div>
  );
}