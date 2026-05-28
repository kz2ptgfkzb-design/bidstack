import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  await prisma.bid.update({
    where: { id },
    data: { status: "IN_PROGRESS", wonAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
