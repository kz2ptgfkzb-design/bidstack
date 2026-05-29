import { prisma } from "@/lib/db";
import { PageHeader } from "../components/PageHeader";
import { SettingsForm } from "./SettingsForm";

export default async function SettingsPage() {
  const settings = await prisma.settings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });

  return (
    <div className="min-h-screen bg-slate-950">
      <PageHeader
        title="Settings"
        subtitle="Bidding filters, automation mode, and the voice samples used when Claude drafts proposals."
      />
      <div className="p-8 max-w-3xl">
        <SettingsForm
          initial={{
            mode: settings.mode as "APPROVAL" | "AUTO",
            minBudget: settings.minBudget,
            maxBudget: settings.maxBudget,
            skills: JSON.parse(settings.skills) as string[],
            voiceSamples: settings.voiceSamples,
            pollIntervalMin: settings.pollIntervalMin,
            autoRespondEnabled: settings.autoRespondEnabled,
            autoRespondMinutes: settings.autoRespondMinutes,
          }}
        />
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";
