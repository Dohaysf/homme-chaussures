import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/currency";
import { site } from "@/lib/config";
import CartIcon from "@/app/components/CartIcon";
import VariantSelector from "./variant-selector";

export const dynamic = "force-dynamic";

const TITRE = "font-[family-name:var(--font-titre)]";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({
    where: { slug },
    include: { images: true, category: true, variants: true },
  });
  if (!product) notFound();

  return (
    <main className="min-h-screen">
      <CartIcon />

      <header className="bg-noir px-6 pb-6 pt-20 text-center text-fond sm:pt-6">
        <Link href="/" className={`${TITRE} text-3xl`}>{site.nom}</Link>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <Link href="/#collection" className="text-sm text-gris hover:text-cuir">
          ← Retour à la collection
        </Link>

        <div className="mt-8 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div className="space-y-4">
            {product.images.map((image, i) => (
              <div key={image.id} className="group relative aspect-[4/5] overflow-hidden bg-sable">
                <Image src={image.url} alt={`${product.name}, photo ${i + 1}`} fill unoptimized
                  className="object-cover transition duration-700 group-hover:scale-125" />
              </div>
            ))}
            {product.images.length === 0 && <div className="aspect-[4/5] bg-sable" />}
          </div>

          <div className="lg:sticky lg:top-10 lg:self-start">
            <p className="text-cuir">{product.category.name}</p>
            <h1 className={`${TITRE} mt-2 text-5xl leading-tight`}>{product.name}</h1>
            <p className="mt-5 text-2xl">{formatPrice(product.price)}</p>
            <p className="mt-6 max-w-md leading-relaxed text-gris">{product.description}</p>

            <div className="mt-10 border-t border-sable pt-8">
              <VariantSelector
                variants={product.variants}
                productName={product.name}
                productSlug={product.slug}
                price={Number(product.price)}
                image={product.images[0]?.url ?? null}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}


