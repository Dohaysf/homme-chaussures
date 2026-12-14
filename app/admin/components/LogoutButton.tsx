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
      className="mt-8 w-full rounded-sm border border-[#e3dbcd] px-4 py-2 text-xs uppercase tracking-widest text-[#7A6B65] hover:border-[#7d4f2c] hover:text-[#7d4f2c]"
    >
      Déconnexion
    </button>
  );
}