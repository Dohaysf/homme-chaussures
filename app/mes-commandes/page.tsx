import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/retry";
import { getClientSession } from "@/lib/clientSession";
import { STATUS_LABELS, STATUS_STYLES } from "@/lib/orderStatus";
import { formatPrice } from "@/lib/currency";
import { site } from "@/lib/config";

const TITRE = "font-[family-name:var(--font-titre)]";

export default async function MyOrdersPage() {
  const session = await getClientSession();
  if (!session) redirect("/connexion?redirect=/mes-commandes");

  const orders = await withRetry(() =>
    prisma.order.findMany({
      where: { userId: session.userId },
      orderBy: { createdAt: "desc" },
      include: {
        items: {
          include: {
            variant: { include: { product: { select: { name: true } } } },
          },
        },
      },
    })
  );

  return (
    <main className="min-h-screen">
      <header className="bg-noir px-6 py-6 text-fond">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
          <Link href="/" className={`${TITRE} text-3xl`}>{site.nom}</Link>
          <Link href="/" className="text-sm text-sable hover:underline">
            ← Retour à la boutique
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-6 py-16">
        <h1 className={`${TITRE} text-5xl`}>Mes commandes</h1>

        {orders.length === 0 ? (
          <div className="mt-10 border-y border-sable py-16 text-center">
            <p className="text-gris">Vous n’avez pas encore passé de commande.</p>
            <Link href="/#collection" className="mt-8 inline-block bg-noir px-9 py-4 text-fond hover:bg-cuir">
              Découvrir la collection
            </Link>
          </div>
        ) : (
          <div className="mt-10 divide-y divide-sable border-y border-sable">
            {orders.map((order) => (
              <Link key={order.id} href={`/commande/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-4 py-7 transition hover:bg-white hover:px-4">
                <div>
                  <p className={`${TITRE} text-xl`}>
                    {order.items
                      .map((i) => `${i.variant.product.name} × ${i.quantity}`)
                      .join(", ")}
                  </p>
                  <p className="mt-1 text-sm text-gris">
                    Commande {order.id.slice(-8).toUpperCase()} du{" "}
                    {order.createdAt.toLocaleDateString("fr-FR", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-5">
                  <span className={`rounded-sm px-3 py-1 text-xs ${STATUS_STYLES[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                  <span className="text-lg">{formatPrice(order.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}


