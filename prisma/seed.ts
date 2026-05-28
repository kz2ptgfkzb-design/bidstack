import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type Stage =
  | "DRAFTED"
  | "PENDING_APPROVAL"
  | "SENT"
  | "IN_PROGRESS"
  | "WON"
  | "LOST"
  | "EXPIRED";

const BIDDED: Array<{
  title: string;
  description: string;
  budget: [number, number];
  jobs: string[];
  client: string;
  rating: number;
  status: Stage;
  daysAgo: number;
  earnings?: number;
}> = [
  {
    title: "Build Shopify store with custom theme",
    description: "Need a clean Shopify store for a skincare brand. Custom theme, around 12 products, ZA payment gateway integration.",
    budget: [25000, 45000],
    jobs: ["Shopify", "Liquid", "CSS"],
    client: "Thandi M.",
    rating: 4.8,
    status: "WON",
    daysAgo: 28,
    earnings: 38000,
  },
  {
    title: "Next.js dashboard for SaaS admin",
    description: "Looking for a developer to build an internal admin dashboard. React/Next.js, charts, role-based access. Hooks into existing Postgres backend.",
    budget: [45000, 80000],
    jobs: ["Next.js", "React", "TypeScript", "PostgreSQL"],
    client: "Pieter v.d. Berg",
    rating: 4.9,
    status: "WON",
    daysAgo: 22,
    earnings: 62000,
  },
  {
    title: "Mobile-first landing page for fintech startup",
    description: "Single-page marketing site. Modern, animated, copywriting included. Must convert.",
    budget: [12000, 22000],
    jobs: ["Next.js", "Tailwind", "Framer Motion"],
    client: "Naledi K.",
    rating: 5.0,
    status: "IN_PROGRESS",
    daysAgo: 9,
  },
  {
    title: "WordPress to Webflow migration",
    description: "Existing WP site with 30 pages. Need it ported to Webflow with the same SEO and improved performance.",
    budget: [18000, 30000],
    jobs: ["Webflow", "SEO", "Content Migration"],
    client: "Innovate Cape",
    rating: 4.7,
    status: "IN_PROGRESS",
    daysAgo: 14,
  },
  {
    title: "AI chatbot for e-commerce site",
    description: "Want a Claude/GPT-powered chatbot embedded in our store. Should answer product questions, track orders, escalate to human.",
    budget: [35000, 60000],
    jobs: ["TypeScript", "Anthropic API", "Node.js"],
    client: "Sipho N.",
    rating: 4.6,
    status: "SENT",
    daysAgo: 3,
  },
  {
    title: "Real estate listing site with map search",
    description: "Custom site for a Joburg agency. Property listings, map filter, agent portal, lead capture. Mobile-first.",
    budget: [55000, 95000],
    jobs: ["Next.js", "Mapbox", "PostgreSQL"],
    client: "Anika du Plessis",
    rating: 4.9,
    status: "SENT",
    daysAgo: 2,
  },
  {
    title: "Logo plus brand identity for restaurant chain",
    description: "Three-restaurant chain rebrand. Logo, colours, typography, menu templates.",
    budget: [8000, 15000],
    jobs: ["Branding", "Illustrator"],
    client: "Karoo Kitchen",
    rating: 4.5,
    status: "SENT",
    daysAgo: 4,
  },
  {
    title: "Crypto trading bot in Node",
    description: "Build a trading bot for Luno and Binance APIs. Backtest framework included.",
    budget: [30000, 55000],
    jobs: ["Node.js", "TypeScript", "Trading APIs"],
    client: "QuantZA",
    rating: 4.2,
    status: "LOST",
    daysAgo: 19,
  },
  {
    title: "Django REST API for logistics platform",
    description: "Backend API for a courier dispatch platform. About 30 endpoints, role-based auth, PostgreSQL.",
    budget: [45000, 75000],
    jobs: ["Django", "Python", "PostgreSQL"],
    client: "RouteCape",
    rating: 4.8,
    status: "WON",
    daysAgo: 47,
    earnings: 58000,
  },
  {
    title: "Email template system for ESP",
    description: "Build a drag-drop email template editor. React-based, MJML export.",
    budget: [38000, 65000],
    jobs: ["React", "MJML", "TypeScript"],
    client: "Mailcraft",
    rating: 4.5,
    status: "WON",
    daysAgo: 65,
    earnings: 51000,
  },
];

const OPEN_JOBS: Array<{
  title: string;
  description: string;
  budget: [number, number];
  jobs: string[];
  client: string;
  rating: number;
  hoursAgo: number;
}> = [
  {
    title: "Build a property booking flow with Stripe",
    description:
      "Need someone to build a multi-step booking checkout for a short-stay rentals site. Calendar, guest count, Stripe split payments to property owners. We have designs in Figma already. Stack is Next.js plus Supabase.",
    budget: [22000, 38000],
    jobs: ["Next.js", "Stripe", "Supabase"],
    client: "StaySouth",
    rating: 4.7,
    hoursAgo: 2,
  },
  {
    title: "Convert Figma designs to React components",
    description:
      "About 24 screens in Figma for a B2B procurement dashboard. Need them turned into reusable React components with Storybook. Tailwind is fine. No backend work, just the component library.",
    budget: [15000, 28000],
    jobs: ["React", "Tailwind", "Storybook"],
    client: "ProcureCo",
    rating: 4.9,
    hoursAgo: 4,
  },
  {
    title: "WhatsApp Business API integration",
    description:
      "Connect our existing CRM (Pipedrive) to WhatsApp Business so reps can message leads inside the CRM thread view. Need two-way sync of messages and contact tagging.",
    budget: [18000, 35000],
    jobs: ["Node.js", "WhatsApp API", "Pipedrive"],
    client: "Lerato M.",
    rating: 4.6,
    hoursAgo: 6,
  },
  {
    title: "Shopify Plus checkout customisation",
    description:
      "Shopify Plus store needs a custom upsell step right after the cart, before payment. Show 2 to 3 product recommendations based on what's in cart. Must work on mobile. Theme is already vintage-style Liquid.",
    budget: [12000, 22000],
    jobs: ["Shopify", "Liquid", "JavaScript"],
    client: "Brew Lab",
    rating: 4.8,
    hoursAgo: 8,
  },
  {
    title: "Build a customer support AI agent",
    description:
      "Want a chat agent that reads our help docs (Notion export) and answers customer questions. Should escalate to human via Slack if confidence is low. Prefer Claude or OpenAI.",
    budget: [35000, 60000],
    jobs: ["Python", "Anthropic API", "Vector DB"],
    client: "Reza D.",
    rating: 4.5,
    hoursAgo: 11,
  },
  {
    title: "iOS push notification setup with deep links",
    description:
      "Existing React Native iOS app needs push notifications via OneSignal with deep linking into specific product pages. Backend already sends events to a queue, just need the mobile side wired up.",
    budget: [9000, 16000],
    jobs: ["React Native", "iOS", "OneSignal"],
    client: "GearUp ZA",
    rating: 4.4,
    hoursAgo: 14,
  },
  {
    title: "Migrate WordPress site to headless on Next.js",
    description:
      "Content stays in WP as headless CMS. Frontend gets rebuilt on Next.js for speed. About 80 pages, mostly blog plus 8 marketing pages. SEO must be preserved exactly.",
    budget: [42000, 70000],
    jobs: ["Next.js", "WordPress", "GraphQL"],
    client: "Kagiso T.",
    rating: 4.9,
    hoursAgo: 18,
  },
  {
    title: "Custom Airtable extension for portfolio tracking",
    description:
      "Build a custom Airtable extension that pulls live prices from Yahoo Finance for tickers in a base. Should refresh on demand and write back to the row. Need it published as a private extension.",
    budget: [7000, 13000],
    jobs: ["Airtable", "JavaScript", "API"],
    client: "Marcus W.",
    rating: 4.7,
    hoursAgo: 22,
  },
  {
    title: "Build a Lemonade-style insurance quote flow",
    description:
      "Multi-step quote flow for a startup selling pet insurance. Should feel conversational, save progress, and submit to our policy engine API at the end. Stack open but React preferred.",
    budget: [28000, 48000],
    jobs: ["React", "TypeScript", "REST API"],
    client: "PetCover",
    rating: 4.8,
    hoursAgo: 26,
  },
  {
    title: "Stripe Connect onboarding for marketplace",
    description:
      "Two-sided marketplace needs Stripe Connect Express onboarding wired up. Sellers in ZA and US. Handle KYC redirect flow, store account IDs, refresh links if onboarding incomplete.",
    budget: [16000, 30000],
    jobs: ["Stripe", "Node.js", "Webhooks"],
    client: "MarketHub",
    rating: 4.6,
    hoursAgo: 32,
  },
];

async function main() {
  console.log("Resetting database...");
  await prisma.message.deleteMany();
  await prisma.bid.deleteMany();
  await prisma.project.deleteMany();
  await prisma.settings.deleteMany();

  await prisma.settings.create({
    data: {
      id: "singleton",
      mode: "AUTO",
      minBudget: 5000,
      maxBudget: 150000,
      skills: JSON.stringify(["React", "Next.js", "Node.js", "TypeScript", "Shopify"]),
      voiceSamples:
        "I focus on shipping the smallest valuable thing first, then iterating. I push back when scope is unclear because it saves us both time. I'm direct in calls, no fluff.",
      pollIntervalMin: 5,
    },
  });

  let i = 0;
  for (const s of BIDDED) {
    const postedAt = new Date(Date.now() - (s.daysAgo + 1) * 86400000);
    const project = await prisma.project.create({
      data: {
        externalId: `fl_${1000 + i}`,
        title: s.title,
        description: s.description,
        budgetMin: s.budget[0],
        budgetMax: s.budget[1],
        currency: "ZAR",
        jobs: JSON.stringify(s.jobs),
        clientName: s.client,
        clientRating: s.rating,
        postedAt,
      },
    });

    const proposalAmount = Math.round(((s.budget[0] + s.budget[1]) / 2) * 0.95);
    const firstName = s.client.split(" ")[0];
    const openers = [
      "If you're not happy with the work, you don't pay. That's the deal.",
      "Don't pay until you're happy with what I ship. Simple as that.",
      "First milestone on me. You only pay once it's what you want.",
      "If the first week doesn't land, no invoice. You decide.",
      "Pay nothing until you sign off. If it's not right, it's free.",
    ];
    const opener = openers[i % openers.length];
    const proposalText = `Hi ${firstName},

${opener}

Read your brief on "${s.title}". I build with ${s.jobs.slice(0, 2).join(" plus ")} weekly so the stack lines up.

Here's how I'd approach it. Spec call to lock scope so we're not guessing. Working slice by end of week one so you can react to something real, not a doc. Weekly demos so nothing drifts.

Open this week. Want to grab 15 minutes tomorrow to walk through it?

Jordan`;

    const sentAt = ["SENT", "IN_PROGRESS", "WON", "LOST"].includes(s.status)
      ? new Date(postedAt.getTime() + 3 * 3600000)
      : null;
    const wonAt = s.status === "WON" || s.status === "IN_PROGRESS"
      ? new Date(postedAt.getTime() + 2 * 86400000)
      : null;
    const completedAt = s.status === "WON" ? new Date(postedAt.getTime() + 14 * 86400000) : null;
    const lostAt = s.status === "LOST" ? new Date(postedAt.getTime() + 5 * 86400000) : null;

    const bid = await prisma.bid.create({
      data: {
        projectId: project.id,
        amount: proposalAmount,
        currency: "ZAR",
        proposalText,
        status: s.status,
        autoGenerated: true,
        sentAt,
        wonAt,
        completedAt,
        lostAt,
        earnings: s.earnings ?? null,
      },
    });

    if (["IN_PROGRESS", "WON"].includes(s.status)) {
      await prisma.message.createMany({
        data: [
          {
            bidId: bid.id,
            direction: "IN",
            body: `Hi Jordan, thanks for the proposal. Looks good. When can you start?`,
            sentAt: new Date(postedAt.getTime() + 6 * 3600000),
          },
          {
            bidId: bid.id,
            direction: "OUT",
            body: `Hey ${firstName}, can kick off Monday. Free tomorrow between 10 and 2 for a 15 min call to lock scope. What works?`,
            autoGenerated: true,
            sentAt: new Date(postedAt.getTime() + 8 * 3600000),
          },
        ],
      });
    }

    i++;
  }

  // Open projects: no bid yet, ready for Quick Bid on /jobs
  for (const j of OPEN_JOBS) {
    const postedAt = new Date(Date.now() - j.hoursAgo * 3600000);
    await prisma.project.create({
      data: {
        externalId: `fl_${2000 + i}`,
        title: j.title,
        description: j.description,
        budgetMin: j.budget[0],
        budgetMax: j.budget[1],
        currency: "ZAR",
        jobs: JSON.stringify(j.jobs),
        clientName: j.client,
        clientRating: j.rating,
        postedAt,
      },
    });
    i++;
  }

  console.log(`Seeded ${BIDDED.length} bidded + ${OPEN_JOBS.length} open projects`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
