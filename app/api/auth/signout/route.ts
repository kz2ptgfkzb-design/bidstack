import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST() {
  await prisma.settings.update({
    where: { id: "singleton" },
    data: {
      freelancerToken: null,
      freelancerRefreshToken: null,
      freelancerExpiresAt: null,
      freelancerUserId: null,
      freelancerUsername: null,
      freelancerAvatarUrl: null,
    },
  });
  return NextResponse.json({ ok: true });
}
