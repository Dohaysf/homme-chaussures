"use client";

import { useState } from "react";
import { useCartStore } from "@/app/store/cartStore";

type Variant = {
  id: string;
  size: string;
  color: string;
  stock: number;
};

type Props = {
  variants: Variant[];
  productName: string;
  productSlug: string;
  price: number;
  image: string | null;
};

export default function VariantSelector({ variants, productName, productSlug, price, image }: Props) {
  const colors = [...new Set(variants.map((v) => v.color))];
  const [color, setColor] = useState(colors[0] ?? "");
  const [size, setSize] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const ofColor = variants
    .filter((v) => v.color === color)
    .sort((a, b) => Number(a.size) - Number(b.size));
  const selected = ofColor.find((v) => v.size === size);

  const add = () => {
    if (!selected) return;
    addItem({
      variantId: selected.id,
      productName,
      productSlug,
      size: selected.size,
      color: selected.color,
      price,
      image,
      stock: selected.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div>
      <p className="mb-3">Couleur : {color}</p>
      <div className="flex flex-wrap gap-2">
        {colors.map((c) => (
          <button key={c} type="button" aria-pressed={color === c}
            onClick={() => {
              setColor(c);
              setSize(null);
            }}
            className={`border px-5 py-2.5 text-sm transition ${color === c ? "border-noir bg-noir text-fond" : "border-sable hover:border-noir"}`}>
            {c}
          </button>
        ))}
      </div>

      <p className="mb-3 mt-8">Pointure</p>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {ofColor.map((v) => (
          <button key={v.id} type="button" disabled={v.stock === 0} aria-pressed={size === v.size}
            onClick={() => setSize(v.size)}
            className={`h-12 border transition disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${size === v.size ? "border-noir bg-noir text-fond" : "border-sable hover:border-noir"}`}>
            {v.size}
          </button>
        ))}
      </div>

      {selected && selected.stock <= 3 && (
        <p className="mt-3 text-sm text-cuir">Plus que {selected.stock} en stock</p>
      )}

      <button type="button" onClick={add} disabled={!selected}
        className="mt-8 w-full bg-noir py-4 text-fond transition hover:bg-cuir disabled:cursor-not-allowed disabled:bg-sable disabled:text-gris">
        {!selected ? "Choisissez une pointure" : added ? "Ajouté au panier ✓" : "Ajouter au panier"}
      </button>
    </div>
  );
}


