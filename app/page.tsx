import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/retry";
import { site } from "@/lib/config";
import CartIcon from "@/app/components/CartIcon";

const TITRE = "font-[family-name:var(--font-titre)]";
const H2 = `${TITRE} text-4xl sm:text-5xl`;
const BOUTON = "inline-block px-9 py-4 font-medium transition";

const BANDE = ["Richelieus", "Derbies", "Mocassins", "Bottines", "Baskets en cuir"];

const OCCASIONS = [
  ["Au bureau", "Un derby brun ou noir, avec un chino ou un costume."],
  ["En cérémonie", "Un richelieu noir bien ciré, avec un costume sombre."],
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

const euro = (value: unknown) =>
  `${Number(value).toFixed(2).replace(".", ",")}\u00a0€`;

function Photo({ src, alt }: { src?: string; alt: string }) {
  if (!src) return <div aria-hidden="true" className="h-full w-full bg-sable" />;
  return (
    <Image src={src} alt={alt} fill unoptimized
      className="object-cover transition duration-700 group-hover:scale-105" />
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

      <div className="overflow-hidden bg-laiton py-2 text-sm text-noir">
        <div className="animate-marquee flex">
          {[...BANDE, ...BANDE, ...BANDE, ...BANDE].map((mot, i) => (
            <span key={i} className="px-10">{mot}</span>
          ))}
        </div>
      </div>

      <header className="bg-noir px-6 pb-5 pt-20 text-fond sm:pt-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4">
          <Link href="/" className={`${TITRE} text-4xl`}>{site.nom}</Link>
          <nav className="flex flex-wrap justify-center gap-8 text-sable">
            <Link href="#collection">Collection</Link>
            <Link href="#style">Conseils de style</Link>
            <Link href="#pointures">Pointures</Link>
            <Link href="/mes-commandes">Mes commandes</Link>
            <Link href="/connexion">Connexion</Link>
          </nav>
        </div>
      </header>

      <section className="bg-noir px-6 pb-24 pt-12 text-fond">
        <div className="mx-auto grid max-w-6xl items-center gap-16 md:grid-cols-2">
          <div>
            <h1 className={`${TITRE} text-5xl leading-tight sm:text-7xl`}>
              L’allure d’un homme se remarque à ses souliers.
            </h1>
            <p className="mt-6 max-w-md text-sable">{site.description}</p>
            <Link href="#collection" className={`${BOUTON} mt-10 bg-laiton text-noir hover:bg-fond`}>
              Découvrir la collection
            </Link>
          </div>
          <Link
            href={featured ? `/produits/${featured.slug}` : "#collection"}
            className="group block border border-laiton p-3"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full">
              <Photo src={featured?.images[0]?.url} alt={featured?.name ?? ""} />
            </div>
            {featured && (
              <p className={`${TITRE} py-3 text-center text-2xl`}>
                {featured.name}, {euro(featured.price)}
              </p>
            )}
          </Link>
        </div>
      </section>

      <section id="collection" className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h2 className={H2}>La collection</h2>
        <nav aria-label="Filtrer par catégorie" className="mt-8 flex flex-wrap justify-center gap-8">
          {filters.map((f) => (
            <Link
              key={f.name}
              href={f.slug ? `/?categorie=${f.slug}#collection` : "/#collection"}
              className={`border-b-2 pb-1 ${(categorie ?? "") === f.slug ? "border-cuir text-cuir" : "border-transparent"}`}
            >
              {f.name}
            </Link>
          ))}
        </nav>
        {shown.length === 0 && (
          <p className="mt-12 text-gris">Les premières paires arrivent bientôt.</p>
        )}
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-14 lg:grid-cols-3">
          {shown.map((p) => (
            <Link key={p.id} href={`/produits/${p.slug}`} className="group block">
              <div className="relative aspect-[4/5] overflow-hidden bg-sable">
                <Photo src={p.images[0]?.url} alt={p.name} />
                {p.variants.every((v) => v.stock === 0) && (
                  <span className="absolute left-0 top-0 bg-noir px-3 py-1 text-sm text-fond">Épuisé</span>
                )}
              </div>
              <p className={`${TITRE} mt-4 text-2xl`}>{p.name}</p>
              <p className="mt-1 text-cuir">{euro(p.price)}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="style" className="bg-sable px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className={H2}>La bonne paire au bon moment</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {OCCASIONS.map(([titre, texte]) => (
              <div key={titre} className="border-t-2 border-cuir pt-5">
                <h3 className={`${TITRE} text-2xl`}>{titre}</h3>
                <p className="mt-3 text-gris">{texte}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="pointures" className="mx-auto grid max-w-6xl gap-16 px-6 py-24 md:grid-cols-2">
        <div>
          <h2 className={H2}>Guide des pointures</h2>
          <p className="mt-4 text-gris">Mesurez votre pied en fin de journée. Valeurs indicatives.</p>
          <dl className="mt-8 grid grid-cols-4 gap-px bg-sable">
            {POINTURES.map(([eu, cm]) => (
              <div key={eu} className="bg-fond py-4 text-center">
                <dt className={`${TITRE} text-2xl`}>{eu}</dt>
                <dd className="text-sm text-gris">{cm} cm</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2 className={H2}>Vos questions</h2>
          <div className="mt-8 divide-y divide-sable border-y border-sable">
            {FAQ.map(([q, a]) => (
              <details key={q} className="py-5">
                <summary className="cursor-pointer font-medium">{q}</summary>
                <p className="mt-3 text-gris">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t-4 border-laiton bg-noir px-6 py-14 text-center text-sable">
        <p className={`${TITRE} text-3xl text-fond`}>{site.nom}</p>
        <p className="mt-3 text-sm">© {new Date().getFullYear()} {site.nom}</p>
      </footer>
    </main>
  );
}