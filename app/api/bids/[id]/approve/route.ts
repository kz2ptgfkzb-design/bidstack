import { prisma } from "@/lib/db";
import { placeBid } from "@/lib/freelancer-client";
import { NextResponse } from "next/server";

const ERROR_HTTP_STATUS: Record<string, number> = {
  rate_limited: 429,
  insufficient_bids: 402,
  scope: 403,
  auth: 401,
  invalid: 400,
  unknown: 502,
};

export async function POST(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const bid = await prisma.bid.findUnique({ where: { id }, include: { project: true } });
  if (!bid) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (!["DRAFTED", "PENDING_APPROVAL"].includes(bid.status)) {
    return NextResponse.json({ error: "already sent" }, { status: 400 });
  }

  const result = await placeBid({
    projectExternalId: bid.project.externalId,
    amount: bid.amount,
    description: bid.proposalText,
    period: 14,
  });

  if (!result.ok) {
    return NextResponse.json(
      {
        error: result.error.message,
        code: result.error.code,
        retryAfterSeconds: result.error.retryAfterSeconds,
      },
      { status: ERROR_HTTP_STATUS[result.error.code] ?? 502 },
    );
  }

  const updated = await prisma.bid.update({
    where: { id },
    data: { status: "SENT", sentAt: new Date() },
  });

  return NextResponse.json({ ok: true, bid: updated });
}
