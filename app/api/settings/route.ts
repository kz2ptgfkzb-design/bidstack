import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const data = {
    mode: body.mode,
    minBudget: body.minBudget,
    maxBudget: body.maxBudget,
    skills: JSON.stringify(body.skills),
    voiceSamples: body.voiceSamples,
    pollIntervalMin: body.pollIntervalMin,
    autoRespondEnabled: body.autoRespondEnabled,
    autoRespondMinutes: body.autoRespondMinutes,
  };
  const updated = await prisma.settings.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...data },
    update: data,
  });
  return NextResponse.json({ ok: true, settings: updated });
}
