"use client";

import Link from "next/link";
import type { PointerEvent } from "react";

const CSS = `
.fs-scene { perspective: 900px; }
.fs-tilt { transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)); transition: transform .25s ease-out; transform-style: preserve-3d; }
.fs-float { animation: fs-float 5s ease-in-out infinite; transform-style: preserve-3d; }
.fs-shadow { animation: fs-shadow 5s ease-in-out infinite; }
@keyframes fs-float {
  0%, 100% { transform: translate3d(0, 10px, 0) rotateY(-18deg) rotateZ(-6deg); }
  50% { transform: translate3d(0, -28px, 60px) rotateY(18deg) rotateZ(3deg); }
}
@keyframes fs-shadow {
  0%, 100% { transform: scale(1); opacity: .65; }
  50% { transform: scale(.7); opacity: .3; }
}
@media (prefers-reduced-motion: reduce) {
  .fs-float, .fs-shadow { animation: none; }
}
`;

export default function FloatingShoe({ href = "#collection" }: { href?: string }) {
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    e.currentTarget.style.setProperty("--ry", `${x * 30}deg`);
    e.currentTarget.style.setProperty("--rx", `${-y * 20}deg`);
  };

  const reset = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      onPointerMove={move}
      onPointerLeave={reset}
      className="fs-scene relative flex min-h-[30rem] items-center justify-center overflow-hidden p-8"
    >
      <style>{CSS}</style>
      <div aria-hidden="true"
        className="absolute h-96 w-96 rounded-full bg-laiton/25 blur-3xl" />
      <div className="fs-tilt relative w-full max-w-lg">
        <Link href={href} className="block">
          <div className="fs-float">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/products/MOcassinnn.png" alt="Paire de chaussures pour homme"
              className="max-h-[32rem] w-full rounded-sm object-cover shadow-2xl" />
          </div>
        </Link>
        <div aria-hidden="true"
          className="fs-shadow mx-auto mt-6 h-6 w-3/4 rounded-full bg-black blur-xl" />
      </div>
    </div>
  );
}
