import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/retry";
import { getClientSession } from "@/lib/clientSession";
import {
  STATUS_LABELS,
  STATUS_STYLES,
  PAYMENT_LABELS,
} from "@/lib/orderStatus";
import { formatPrice } from "@/lib/currency";

const DISPLAY = "font-[family-name:var(--font-display)]";

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const session = await getClientSession();
  if (!session) redirect(`/connexion?redirect=/commande/${id}`);

  const order = await withRetry(() =>
    prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            variant: { include: { product: { select: { name: true } } } },
          },
        },
      },
    })
  );

  if (!order || order.userId !== session.userId) notFound();

  return (
    <main className="min-h-screen bg-[#f6f5f2] px-6 py-12 text-[#0f1a2e] sm:px-12">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <p className="text-3xl text-[#d8bf8a]">✓</p>
          <h1 className={`${DISPLAY} mt-3 text-4xl text-[#0f1a2e] sm:text-5xl`}>
            Merci pour votre commande
          </h1>
          <p className="mt-3 text-sm text-[#5b6270]">
            Commande{" "}
            <span className="font-mono">
              #{order.id.slice(-8).toUpperCase()}
            </span>{" "}
            ·{" "}
            {order.createdAt.toLocaleDateString("fr-FR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
          <span
            className={`mt-4 inline-block px-4 py-1 text-xs ${STATUS_STYLES[order.status]}`}
          >
            {STATUS_LABELS[order.status]}
          </span>
        </div>

        {order.paymentMethod === "COD" && (
          <div className="mt-8 border border-[#d8bf8a]/70 bg-[#f6f5f2] p-5 text-sm leading-relaxed text-[#0f1a2e]">
            <p className="font-medium">Ce qui se passe maintenant</p>
            <p className="mt-2 text-[#5b6270]">
              Nous allons vous contacter
              {order.shippingPhone ? ` au ${order.shippingPhone}` : ""} (appel
              ou WhatsApp) pour confirmer votre commande. Vous réglerez{" "}
              <strong className="text-[#0f1a2e]">
                {formatPrice(order.total)}
              </strong>{" "}
              en espèces à la livraison.
            </p>
          </div>
        )}

        <div className="mt-8 border border-[#e4e1da] bg-[#f6f5f2] p-6 sm:p-8">
          <div className="divide-y divide-[#e4e1da]">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium">{item.variant.product.name}</p>
                  <p className="text-xs text-[#5b6270]">
                    Pointure {item.variant.size}, {item.variant.color} · ×{" "}
                    {item.quantity}
                  </p>
                </div>
                <p className="shrink-0">
                  {formatPrice(Number(item.unitPrice) * item.quantity)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-2 flex items-baseline justify-between border-t border-[#e4e1da] pt-4">
            <span>Total</span>
            <span className={`${DISPLAY} text-2xl text-[#0f1a2e]`}>
              {formatPrice(order.total)}
            </span>
          </div>

          <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div className="bg-[#f6f5f2] p-4">
              <p className="mb-1 text-xs uppercase tracking-widest text-[#5b6270]">
                Livraison
              </p>
              {order.shippingAddress}
              <br />
              {order.shippingZip} {order.shippingCity}
              {order.shippingPhone && (
                <>
                  <br />
                  {order.shippingPhone}
                </>
              )}
            </div>
            <div className="bg-[#f6f5f2] p-4">
              <p className="mb-1 text-xs uppercase tracking-widest text-[#5b6270]">
                Paiement
              </p>
              {PAYMENT_LABELS[order.paymentMethod]}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/mes-commandes"
            className="bg-[#0f1a2e] px-7 py-3 text-[12px] uppercase tracking-[0.2em] text-[#f6f5f2] transition hover:bg-[#85652f]"
          >
            Mes commandes
          </Link>
          <Link
            href="/"
            className="border border-[#e4e1da] px-7 py-3 text-[12px] uppercase tracking-[0.2em] text-[#0f1a2e] transition hover:border-[#0f1a2e]"
          >
            Continuer mes achats
          </Link>
        </div>
      </div>
    </main>
  );
}


