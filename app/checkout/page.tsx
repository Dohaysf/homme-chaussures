import { redirect } from "next/navigation";
import Link from "next/link";
import CheckoutForm from "@/app/components/CheckoutForm";
import { getClientSession } from "@/lib/clientSession";

export default async function CheckoutPage() {
  const session = await getClientSession();
  if (!session) redirect("/connexion?redirect=/checkout");

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-6 py-12 text-[#14241f] sm:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/panier"
          className="text-sm text-[#5f615b] hover:text-[#14241f]"
        >
          ← Retour au panier
        </Link>

        <h1 className="mb-10 mt-6 font-[family-name:var(--font-display)] text-4xl text-[#14241f] sm:text-5xl">
          Finaliser ma commande
        </h1>

        <CheckoutForm />
      </div>
    </main>
  );
}