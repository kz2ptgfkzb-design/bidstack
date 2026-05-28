import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const updated = await prisma.settings.upsert({
    where: { id: "singleton" },
    create: {
      id: "singleton",
      mode: body.mode,
      minBudget: body.minBudget,
      maxBudget: body.maxBudget,
      skills: JSON.stringify(body.skills),
      voiceSamples: body.voiceSamples,
      pollIntervalMin: body.pollIntervalMin,
    },
    update: {
      mode: body.mode,
      minBudget: body.minBudget,
      maxBudget: body.maxBudget,
      skills: JSON.stringify(body.skills),
      voiceSamples: body.voiceSamples,
      pollIntervalMin: body.pollIntervalMin,
    },
  });
  return NextResponse.json({ ok: true, settings: updated });
}
