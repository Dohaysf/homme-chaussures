import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/retry";
import { site } from "@/lib/config";
import CartIcon from "@/app/components/CartIcon";
import FloatingShoe from "@/app/components/FloatingShoe";
import Galerie from "@/app/components/Galerie";
import Lumiere from "@/app/components/Lumiere";
import HistoireAvis from "@/app/components/HistoireAvis";

const TITRE = "font-[family-name:var(--font-titre)]";
const H2 = `${TITRE} text-4xl sm:text-5xl`;

const OCCASIONS = [
  ["Le bureau", "Un derby brun ou noir, avec un chino ou un costume."],
  ["La cérémonie", "Un richelieu noir bien ciré, avec un costume sombre."],
  ["Le week-end", "Un mocassin ou une bottine en daim, avec un jean droit."],
];

// Correspondances indicatives : à vérifier avec votre fournisseur
const POINTURES = [
  [39, "24,5"], [40, "25"], [41, "26"], [42, "26,5"],
  [43, "27,5"], [44, "28"], [45, "29"], [46, "29,5"],
];

const FAQ = [
  ["Comment suivre ma commande ?", "Connectez-vous et ouvrez « Mes commandes »."],
  ["Comment entretenir le cuir ?", "Dépoussiérez, cirez régulièrement et laissez reposer la paire sur des embauchoirs."],
  ["Et le daim ?", "Brossez-le à sec et évitez de le mouiller."],
];

const prix = (value: unknown) =>
  `${Number(value).toFixed(2).replace(".", ",")}\u00a0MAD`;

function Photo({ src, alt }: { src?: string; alt: string }) {
  if (!src) return <div aria-hidden="true" className="h-full w-full bg-sable" />;
  return (
    <Image src={src} alt={alt} fill unoptimized
      className="object-cover transition duration-1000 group-hover:scale-[1.03]" />
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}) {
  const { categorie } = await searchParams;
  const all = await withRetry(() =>
    prisma.product.findMany({
      include: { images: true, category: true, variants: true },
      orderBy: { createdAt: "desc" },
    })
  );
  const categories = await withRetry(() =>
    prisma.category.findMany({ orderBy: { name: "asc" } })
  );
  const shown = categorie ? all.filter((p) => p.category.slug === categorie) : all;
  const featured = all.find((p) => p.images[0]);
  const filters = [
    { name: "Tout voir", slug: "" },
    ...categories.map((c) => ({ name: c.name, slug: c.slug })),
  ];

  return (
    <main className="min-h-screen overflow-x-clip">
      <CartIcon />
      <Lumiere />

      <header className="border-b border-sable px-6 pb-5 pt-20 sm:pt-8">
        <div className="mx-auto grid max-w-6xl items-center gap-4 text-center lg:grid-cols-[1fr_auto_1fr]">
          <nav className="flex justify-center gap-8 lg:justify-start">
            <Link href="#collection">Collection</Link>
            <Link href="#style">Le style</Link>
            <Link href="#pointures">Pointures</Link>
            <Link href="#histoire">Histoire</Link>
            <Link href="#avis">Avis</Link>
          </nav>
          <Link href="/" className={`${TITRE} order-first text-4xl lg:order-none`}>
            {site.nom}
          </Link>
          <div className="hidden lg:block" />
        </div>
      </header>

      <section className="grid bg-noir text-fond md:min-h-[82vh] md:grid-cols-2">
        <div className="flex flex-col justify-center px-8 py-20 lg:px-20">
          <h1 className={`${TITRE} max-w-xl text-5xl leading-[1.1] sm:text-6xl`}>
            L’élégance se porte jusqu’au bout des pieds.
          </h1>
          <p className="mt-8 max-w-md text-lg text-sable">{site.description}</p>
          <Link href="#collection"
            className="mt-12 self-start border border-laiton px-10 py-4 transition hover:bg-laiton hover:text-noir">
            Découvrir la collection
          </Link>
        </div>
        <FloatingShoe href={featured ? `/produits/${featured.slug}` : "#collection"} />
      </section>

      <Galerie
        items={all
          .filter((p) => p.images[0])
          .map((p) => ({ slug: p.slug, name: p.name, image: p.images[0].url }))}
      />

      <section id="collection" className="mx-auto max-w-6xl px-6 py-28 text-center">
        <h2 className={H2}>La collection</h2>
        <nav aria-label="Filtrer par catégorie" className="mt-8 flex flex-wrap justify-center gap-8">
          {filters.map((f) => (
            <Link key={f.name}
              href={f.slug ? `/?categorie=${f.slug}#collection` : "/#collection"}
              className={`border-b pb-1 ${(categorie ?? "") === f.slug ? "border-noir" : "border-transparent text-gris"}`}>
              {f.name}
            </Link>
          ))}
        </nav>
        {shown.length === 0 && (
          <p className="mt-16 text-gris">Les premières paires arrivent bientôt.</p>
        )}
        <div className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => {
            const couleurs = [...new Set(p.variants.map((v) => v.color))];
            return (
              <Link key={p.id} href={`/produits/${p.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-sable">
                  <Photo src={p.images[0]?.url} alt={p.name} />
                  {p.variants.every((v) => v.stock === 0) && (
                    <span className="absolute left-0 top-0 bg-noir px-4 py-1.5 text-sm text-fond">Épuisé</span>
                  )}
                </div>
                <p className={`${TITRE} mt-5 text-2xl`}>{p.name}</p>
                <p className="mt-1 text-sm text-gris">{couleurs.join(", ")}</p>
                <p className="mt-2">{prix(p.price)}</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section id="style" className="bg-noir px-6 py-28 text-fond">
        <div className="mx-auto max-w-4xl">
          <h2 className={`${H2} text-center`}>La bonne paire au bon moment</h2>
          <dl className="mt-14 divide-y divide-laiton/40 border-y border-laiton/40">
            {OCCASIONS.map(([titre, texte]) => (
              <div key={titre} className="grid gap-2 py-8 sm:grid-cols-[1fr_1.5fr] sm:items-center">
                <dt className={`${TITRE} text-3xl text-laiton`}>{titre}</dt>
                <dd className="text-sable">{texte}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="pointures" className="mx-auto max-w-6xl px-6 py-28 text-center">
        <h2 className={H2}>Trouvez votre pointure</h2>
        <p className="mt-4 text-gris">Mesurez votre pied en fin de journée. Valeurs indicatives.</p>
        <div className="mt-12 grid grid-cols-4 gap-y-6 md:grid-cols-8">
          {POINTURES.map(([eu, cm]) => (
            <div key={eu} className="border-l border-t border-noir pb-2 pt-6 last:border-r">
              <p className={`${TITRE} text-3xl`}>{eu}</p>
              <p className="mt-1 text-sm text-gris">{cm} cm</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-28">
        <h2 className={`${H2} text-center`}>Vos questions</h2>
        <div className="mt-10 divide-y divide-sable border-y border-sable">
          {FAQ.map(([q, a]) => (
            <details key={q} className="py-6">
              <summary className="cursor-pointer">{q}</summary>
              <p className="mt-3 text-gris">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <HistoireAvis />

      <footer className="bg-noir px-6 py-16 text-center text-sable">
        <p className={`${TITRE} text-3xl text-fond`}>{site.nom}</p>
        <p className="mt-4 text-sm">© {new Date().getFullYear()} {site.nom}</p>
      </footer>
    </main>
  );
}