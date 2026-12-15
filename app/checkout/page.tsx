import { redirect } from "next/navigation";
import Link from "next/link";
import CheckoutForm from "@/app/components/CheckoutForm";
import { getClientSession } from "@/lib/clientSession";

export default async function CheckoutPage() {
  const session = await getClientSession();
  if (!session) redirect("/connexion?redirect=/checkout");

  return (
    <main className="min-h-screen bg-[#f6f5f2] px-6 py-12 text-[#0f1a2e] sm:px-12">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/panier"
          className="text-sm text-[#5b6270] hover:text-[#0f1a2e]"
        >
          ← Retour au panier
        </Link>

        <h1 className="mb-10 mt-6 font-[family-name:var(--font-display)] text-4xl text-[#0f1a2e] sm:text-5xl">
          Finaliser ma commande
        </h1>

        <CheckoutForm />
      </div>
    </main>
  );
}


