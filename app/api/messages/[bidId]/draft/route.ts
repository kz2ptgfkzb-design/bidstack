import { prisma } from "@/lib/db";
import { generateReply } from "@/lib/proposal-generator";
import { NextResponse } from "next/server";

export async function POST(_req: Request, ctx: { params: Promise<{ bidId: string }> }) {
  const { bidId } = await ctx.params;
  const bid = await prisma.bid.findUnique({
    where: { id: bidId },
    include: { project: true, messages: { orderBy: { sentAt: "asc" } } },
  });
  if (!bid) return NextResponse.json({ error: "not found" }, { status: 404 });

  const ctx2 = bid.messages
    .slice(-6)
    .map((m) => `${m.direction === "IN" ? "Client" : "You"}: ${m.body}`)
    .join("\n");

  const draft = await generateReply({
    conversationContext: ctx2,
    projectTitle: bid.project.title,
  });

  return NextResponse.json({ ok: true, draft });
}
