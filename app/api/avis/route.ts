import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Seuls les avis approuvés sont visibles
export async function GET() {
  const avis = await prisma.review.findMany({
    where: { approved: true },
    orderBy: { createdAt: "desc" },
    take: 6,
    select: { id: true, name: true, message: true, rating: true },
  });
  return NextResponse.json(avis);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const message = String(body?.message ?? "").trim();
  const rating = Number(body?.rating);

  // Champ piège : seuls les robots le remplissent
  if (body?.site) return NextResponse.json({ ok: true });

  if (name.length < 2 || name.length > 60 || message.length < 5 || message.length > 600 ||
      !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Vérifiez votre nom et votre message." }, { status: 400 });
  }

  await prisma.review.create({ data: { name, message, rating } });
  return NextResponse.json({ ok: true });
}