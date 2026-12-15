import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { withRetry } from "@/lib/retry";
import {
  STATUS_LABELS,
  STATUS_STYLES,
  PAYMENT_LABELS,
} from "@/lib/orderStatus";
import { formatPrice } from "@/lib/currency";
import { whatsappLink } from "@/lib/whatsapp";
import OrderStatusSelect from "@/app/admin/components/OrderStatusSelect";

export const dynamic = "force-dynamic";

const DISPLAY = "font-[family-name:var(--font-display)]";
const card = "border border-[#e4e1da] bg-[#f6f5f2] p-6";
const label = "mb-2 text-xs uppercase tracking-widest text-[#5b6270]";
const smallButton =
  "border border-[#e4e1da] px-4 py-2 text-xs uppercase tracking-widest text-[#0f1a2e] transition hover:border-[#0f1a2e]";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const order = await withRetry(() =>
    prisma.order.findUnique({
      where: { id },
      include: {
        user: true,
        items: {
          include: {
            variant: {
              include: { product: { include: { images: true } } },
            },
          },
        },
      },
    })
  );

  if (!order) notFound();

  const ref = order.id.slice(-8).toUpperCase();
  const phone = order.shippingPhone;
  const toCollect =
    order.paymentMethod === "COD" &&
    order.status !== "DELIVERED" &&
    order.status !== "CANCELLED";

  const message =
    `Bonjour ${order.user.name}, c’est Maison Homme. ` +
    `Nous avons bien reçu votre commande n° ${ref} d’un montant de ${formatPrice(order.total)}, ` +
    `à régler à la livraison. Pouvez-vous nous confirmer votre adresse : ` +
    `${order.shippingAddress}, ${order.shippingCity} ? Merci !`;

  return (
    <div className="p-6 sm:p-10">
      <Link
        href="/admin/commandes"
        className="text-sm text-[#5b6270] hover:text-[#0f1a2e]"
      >
        ← Retour aux commandes
      </Link>

      <div className="mb-8 mt-4 flex flex-wrap items-center gap-4">
        <h1 className={`${DISPLAY} text-3xl text-[#0f1a2e]`}>
          Commande #{ref}
        </h1>
        <span className={`px-3 py-1 text-xs ${STATUS_STYLES[order.status]}`}>
          {STATUS_LABELS[order.status]}
        </span>
        <span className="text-sm text-[#5b6270]">
          {order.createdAt.toLocaleString("fr-FR", {
            dateStyle: "long",
            timeStyle: "short",
          })}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className={`${card} lg:col-span-2`}>
          <p className={label}>Articles</p>
          <div className="divide-y divide-[#e4e1da]">
            {order.items.map((item) => {
              const image = item.variant.product.images[0]?.url;
              const line = Number(item.unitPrice) * item.quantity;
              return (
                <div key={item.id} className="flex items-center gap-4 py-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-[#ece6da]">
                    {image && (
                      <Image
                        src={image}
                        alt={item.variant.product.name}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`${DISPLAY} text-xl`}>
                      {item.variant.product.name}
                    </p>
                    <p className="text-xs uppercase tracking-wide text-[#5b6270]">
                      {item.variant.size} · {item.variant.color}
                    </p>
                    <p className="mt-1 text-xs text-[#5b6270]">
                      {item.quantity} × {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <p className="text-[#85652f]">{formatPrice(line)}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex items-baseline justify-between border-t border-[#e4e1da] pt-4">
            <span>Total</span>
            <span className={`${DISPLAY} text-2xl text-[#0f1a2e]`}>
              {formatPrice(order.total)}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <div className={card}>
            <p className={label}>Statut</p>
            <OrderStatusSelect orderId={order.id} current={order.status} />
            {order.paymentMethod === "COD" && (
              <p className="mt-3 text-xs leading-relaxed text-[#5b6270]">
                Paiement à la livraison : passe la commande à « Livrée »
                quand l&apos;argent est encaissé. Si la cliente ne répond pas
                ou refuse le colis, passe-la à « Annulée » : le stock
                revient automatiquement.
              </p>
            )}
          </div>

          <div className={card}>
            <p className={label}>Paiement</p>
            <p className="font-medium">{PAYMENT_LABELS[order.paymentMethod]}</p>
            {toCollect && (
              <p className="mt-2 text-sm text-[#5b6270]">
                À encaisser :{" "}
                <span className={`${DISPLAY} text-xl text-[#85652f]`}>
                  {formatPrice(order.total)}
                </span>
              </p>
            )}
          </div>

          <div className={card}>
            <p className={label}>Cliente</p>
            <p className="font-medium">{order.user.name}</p>
            <p className="text-sm text-[#5b6270]">{order.user.email}</p>

            {phone ? (
              <>
                <p className="mt-3 font-medium">{phone}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a href={`tel:${phone}`} className={smallButton}>
                    Appeler
                  </a>
                  <a
                    href={whatsappLink(phone, message)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={smallButton}
                  >
                    WhatsApp
                  </a>
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-[#5b6270]">
                Aucun numéro enregistré (commande ancienne).
              </p>
            )}
          </div>

          <div className={card}>
            <p className={label}>Livraison</p>
            <p className="text-sm leading-relaxed">
              {order.shippingAddress}
              <br />
              {order.shippingZip} {order.shippingCity}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


