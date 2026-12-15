"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/connexion");
    router.refresh();
  };

  return (
    <button
      onClick={handleLogout}
      className="mt-8 w-full rounded-sm border border-[#e4e1da] px-4 py-2 text-xs uppercase tracking-widest text-[#7A6B65] hover:border-[#85652f] hover:text-[#85652f]"
    >
      Déconnexion
    </button>
  );
}


