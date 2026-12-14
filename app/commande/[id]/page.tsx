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
    <main className="min-h-screen bg-[#f7f5f0] px-6 py-12 text-[#14241f] sm:px-12">
      <div className="mx-auto max-w-2xl">
        <div className="text-center">
          <p className="text-3xl text-[#c4a46a]">✓</p>
          <h1 className={`${DISPLAY} mt-3 text-4xl text-[#14241f] sm:text-5xl`}>
            Merci pour votre commande
          </h1>
          <p className="mt-3 text-sm text-[#5f615b]">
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
          <div className="mt-8 border border-[#c4a46a]/70 bg-[#f7f5f0] p-5 text-sm leading-relaxed text-[#14241f]">
            <p className="font-medium">Ce qui se passe maintenant</p>
            <p className="mt-2 text-[#5f615b]">
              Nous allons vous contacter
              {order.shippingPhone ? ` au ${order.shippingPhone}` : ""} (appel
              ou WhatsApp) pour confirmer votre commande. Vous réglerez{" "}
              <strong className="text-[#14241f]">
                {formatPrice(order.total)}
              </strong>{" "}
              en espèces à la livraison.
            </p>
          </div>
        )}

        <div className="mt-8 border border-[#e3dbcd] bg-[#f7f5f0] p-6 sm:p-8">
          <div className="divide-y divide-[#e3dbcd]">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium">{item.variant.product.name}</p>
                  <p className="text-xs text-[#5f615b]">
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

          <div className="mt-2 flex items-baseline justify-between border-t border-[#e3dbcd] pt-4">
            <span>Total</span>
            <span className={`${DISPLAY} text-2xl text-[#14241f]`}>
              {formatPrice(order.total)}
            </span>
          </div>

          <div className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
            <div className="bg-[#f7f5f0] p-4">
              <p className="mb-1 text-xs uppercase tracking-widest text-[#5f615b]">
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
            <div className="bg-[#f7f5f0] p-4">
              <p className="mb-1 text-xs uppercase tracking-widest text-[#5f615b]">
                Paiement
              </p>
              {PAYMENT_LABELS[order.paymentMethod]}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/mes-commandes"
            className="bg-[#14241f] px-7 py-3 text-[12px] uppercase tracking-[0.2em] text-[#f7f5f0] transition hover:bg-[#7d4f2c]"
          >
            Mes commandes
          </Link>
          <Link
            href="/"
            className="border border-[#e3dbcd] px-7 py-3 text-[12px] uppercase tracking-[0.2em] text-[#14241f] transition hover:border-[#14241f]"
          >
            Continuer mes achats
          </Link>
        </div>
      </div>
    </main>
  );
}