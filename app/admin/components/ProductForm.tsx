"use client";

import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { POINTURES } from "@/lib/sizes";

export type VariantInput = {
  id?: string;
  size: string;
  color: string;
  stock: number;
  sku: string;
};

export type ProductFormData = {
  id?: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  categoryId: string;
  imageUrl: string;
  variants: VariantInput[];
};

type Props = {
  categories: { id: string; name: string }[];
  initial?: ProductFormData;
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const newVariant = (): VariantInput => ({ size: "42", color: "", stock: 0, sku: "" });

const inputClass =
  "w-full rounded-lg border border-[#e4e1da] bg-[#f6f5f2] px-4 py-2.5 text-sm outline-none focus:border-[#0f1a2e]";
const labelClass = "mb-1.5 block text-sm text-[#5b6270]";
const cardClass = "rounded-sm bg-white p-6 shadow-sm";

export default function ProductForm({ categories, initial }: Props) {
  const router = useRouter();
  const isEdit = Boolean(initial?.id);

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? categories[0]?.id ?? ""
  );
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(initial?.imageUrl ?? "");
  const [variants, setVariants] = useState<VariantInput[]>(
    initial?.variants ?? [newVariant()]
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!selectedImage) return;
    const url = URL.createObjectURL(selectedImage);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  const handleNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const updateVariant = (index: number, patch: Partial<VariantInput>) =>
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, ...patch } : v)));

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Format non autorisé. Utilise JPG, PNG ou WEBP.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("L'image ne doit pas dépasser 5 Mo.");
      e.target.value = "";
      return;
    }
    setError("");
    setSelectedImage(file);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setPreviewUrl("");
    setImageUrl("");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      let uploadedImageUrl = imageUrl.trim();

      // Envoi de la photo vers Cloudinary
      if (selectedImage) {
        const formData = new FormData();
        formData.append("image", selectedImage);

        const uploadRes = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) {
          throw new Error(uploadData.error || "Erreur lors de l'upload de l'image");
        }
        uploadedImageUrl = uploadData.imageUrl;
      }

      const res = await fetch(
        isEdit ? `/api/admin/products/${initial!.id}` : "/api/admin/products",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            slug,
            description,
            price: Number(price),
            categoryId,
            imageUrl: uploadedImageUrl,
            variants,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Une erreur est survenue");

      router.push("/admin/produits");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Supprimer définitivement ce produit ?")) return;
    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/admin/products/${initial!.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Suppression impossible");

      router.push("/admin/produits");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Suppression impossible");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-8">
      <div className={`space-y-5 ${cardClass}`}>
        <label className="block">
          <span className={labelClass}>Nom du produit</span>
          <input required value={name} className={inputClass}
            placeholder="Mocassin en cuir"
            onChange={(e) => handleNameChange(e.target.value)} />
        </label>

        <label className="block">
          <span className={labelClass}>Slug (URL)</span>
          <input required value={slug} className={inputClass}
            placeholder="mocassin-en-cuir"
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }} />
        </label>

        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea required rows={4} value={description} className={inputClass}
            onChange={(e) => setDescription(e.target.value)} />
        </label>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Prix (MAD)</span>
            <input required type="number" step="0.01" min="0" value={price}
              className={inputClass} onChange={(e) => setPrice(e.target.value)} />
          </label>

          <label className="block">
            <span className={labelClass}>Catégorie</span>
            <select value={categoryId} className={inputClass}
              onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="block cursor-pointer rounded-sm border-2 border-dashed border-[#d8bf8a] p-6 text-center">
          <span className="text-sm font-medium">Choisir une photo depuis mon ordinateur</span>
          <span className="mt-1 block text-xs text-[#5b6270]">JPG, PNG ou WEBP, 5 Mo maximum</span>
          <input type="file" accept="image/jpeg,image/png,image/webp"
            className="hidden" onChange={handleImageChange} />
        </label>

        {previewUrl && (
          <div className="flex items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt="Aperçu du produit"
              className="h-48 w-36 rounded-xl object-cover" />
            <button type="button" onClick={handleRemoveImage}
              className="text-sm text-red-600 hover:underline">
              Supprimer la photo
            </button>
          </div>
        )}
      </div>

      <div className={cardClass}>
        <div className="mb-4 flex items-center justify-between">
          <p className="text-lg">Pointures, couleurs et stock</p>
          <button type="button"
            onClick={() => setVariants((prev) => [...prev, newVariant()])}
            className="rounded-lg border border-[#0f1a2e] px-4 py-1.5 text-sm">
            + Ajouter
          </button>
        </div>

        <div className="space-y-3">
          {variants.map((v, i) => (
            <div key={v.id ?? i}
              className="grid grid-cols-2 gap-2 sm:grid-cols-[90px_1fr_90px_1fr_auto]">
              <select aria-label="Pointure" value={v.size} className={inputClass}
                onChange={(e) => updateVariant(i, { size: e.target.value })}>
                {POINTURES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <input required aria-label="Couleur" placeholder="Couleur (ex. Cognac)"
                value={v.color} className={inputClass}
                onChange={(e) => updateVariant(i, { color: e.target.value })} />
              <input required aria-label="Stock" type="number" min="0" placeholder="Stock"
                value={v.stock} className={inputClass}
                onChange={(e) => updateVariant(i, { stock: Number(e.target.value) })} />
              <input required aria-label="SKU" placeholder="SKU"
                value={v.sku} className={inputClass}
                onChange={(e) => updateVariant(i, { sku: e.target.value })} />
              <button type="button" aria-label="Retirer la variante"
                disabled={variants.length === 1}
                onClick={() => setVariants((prev) => prev.filter((_, n) => n !== i))}
                className="px-3 disabled:opacity-30">
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving}
          className="rounded-lg bg-[#0f1a2e] px-8 py-3 text-white disabled:opacity-50">
          {saving ? "Enregistrement..." : isEdit ? "Enregistrer" : "Créer le produit"}
        </button>
        {isEdit && (
          <button type="button" onClick={handleDelete} disabled={saving}
            className="rounded-lg border border-[#e4e1da] px-6 py-3 hover:text-red-600 disabled:opacity-50">
            Supprimer
          </button>
        )}
      </div>
    </form>
  );
}


