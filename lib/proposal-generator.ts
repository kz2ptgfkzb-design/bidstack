import Anthropic from "@anthropic-ai/sdk";

export type ProposalInput = {
  title: string;
  description: string;
  budgetMin: number;
  budgetMax: number;
  jobs: string[];
  voiceSamples?: string;
};

export type ProposalOutput = {
  proposalText: string;
  suggestedAmount: number;
};

function suggestAmount(min: number, max: number) {
  const midpoint = (min + max) / 2;
  return Math.round(midpoint * 0.95);
}

const BANNED_STARTERS = [
  "Most",
  "Importantly",
  "Furthermore",
  "Moreover",
  "Additionally",
  "In today's",
  "In conclusion",
  "First and foremost",
  "It's important to note",
  "Diving into",
  "Let's",
  "When it comes to",
  "In the realm of",
  "In the world of",
  "I'd love to",
  "I can help",
  "Hi there",
];

const BANNED_WORDS = [
  /\bleverage\b/gi,
  /\butili[sz]e\b/gi,
  /\bstreamline\b/gi,
  /\brobust\b/gi,
  /\bseamless\b/gi,
  /\bcomprehensive\b/gi,
  /\bholistic\b/gi,
  /\bsynerg/gi,
  /\bdelve\b/gi,
  /\btapestry\b/gi,
  /\bnavigating\b/gi,
  /\brealm\b/gi,
];

/**
 * Scrub text of AI tells. Em-dashes get replaced with periods (or commas
 * if the segment is short), banned starters get rewritten, banned vocabulary
 * gets simpler replacements.
 */
export function scrubAITells(text: string): string {
  let out = text;

  // Replace em-dashes and en-dashes with periods or commas
  out = out.replace(/\s+[—–]\s+/g, ". ");
  out = out.replace(/[—–]/g, ", ");

  // Replace double-hyphen used as em-dash
  out = out.replace(/\s+--\s+/g, ". ");

  // Replace banned vocabulary
  const swaps: Array<[RegExp, string]> = [
    [/\bleverage\b/gi, "use"],
    [/\butili[sz]e\b/gi, "use"],
    [/\bstreamline\b/gi, "simplify"],
    [/\brobust\b/gi, "solid"],
    [/\bseamless(ly)?\b/gi, "smooth$1"],
    [/\bcomprehensive\b/gi, "full"],
    [/\bholistic\b/gi, "full"],
    [/\bdelve\b/gi, "dig"],
    [/\bnavigating\b/gi, "working through"],
  ];
  for (const [re, rep] of swaps) out = out.replace(re, rep);

  // Strip banned sentence starters at start of any sentence
  out = out.replace(/(^|\.\s+)(Most|Importantly|Furthermore|Moreover|Additionally|In today's|First and foremost|It's important to note|Diving into|Let's|In the realm of|In the world of)\b[^.]*?\.\s*/gi, "$1");

  return out.trim();
}

const RISK_REVERSAL_OPENERS = [
  "If you're not happy with the work, you don't pay. That's the deal.",
  "Don't pay until you're happy with what I ship. Simple as that.",
  "First milestone on me. You only pay once it's what you want.",
  "If the first week doesn't land, no invoice. You decide.",
  "Pay nothing until you sign off. If it's not right, it's free.",
];

function pickOpener(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return RISK_REVERSAL_OPENERS[Math.abs(h) % RISK_REVERSAL_OPENERS.length];
}

function templatedFallback(input: ProposalInput): ProposalOutput {
  const firstSkill = input.jobs[0] ?? "this stack";
  const secondSkill = input.jobs[1] ? ` plus ${input.jobs[1]}` : "";
  const opener = pickOpener(input.title);

  const proposalText = `Hi,

${opener}

Read your brief on "${input.title}". I build with ${firstSkill}${secondSkill} weekly so the stack lines up.

Here's how I'd approach it. Spec call to lock scope so we're not guessing. Working slice by end of week one so you can react to something real, not a doc. Weekly demos so nothing drifts.

Open this week. Want to grab 15 minutes tomorrow to walk through it?

Jordan`;

  return {
    proposalText: scrubAITells(proposalText),
    suggestedAmount: suggestAmount(input.budgetMin, input.budgetMax),
  };
}

const SYSTEM_PROMPT = `You write cold proposals on Freelancer.com. Your proposals win because they (a) eliminate the client's risk on line one and (b) sound like a human, not a model.

STRUCTURE (in this order, no exceptions):
1. "Hi," on a line by itself.
2. A risk-reversal hook as the FIRST sentence after Hi. Pick ONE of these patterns and vary the phrasing slightly to match the project. The promise must be: client pays nothing until they're happy.
   - "If you're not happy with the work, you don't pay."
   - "Don't pay until the result is what you want."
   - "First milestone is on me. You only pay once you sign off."
   - "If the first week doesn't land, no invoice."
   - "Pay nothing until you're happy with the first deliverable."
   Adapt the phrasing to the brief (e.g. swap "first week" for "first sprint" for short jobs, mention "demo" for design work, "prototype" for engineering). One sentence. Confident, not pleading.
3. One sentence with a SPECIFIC observation about THEIR brief, something only someone who read it would write.
4. Two or three concrete things you'd do (vary the count, do not always use three).
5. One sentence closing with a clear next step (suggest a time, ask one specific question, mention what you'd send next).
6. "Jordan" on a line by itself.

HARD RULES (violating any one means the proposal fails):
- NEVER use em-dashes (—) or en-dashes (–). Use periods or commas.
- NEVER use double-hyphens (--) as a dash.
- NEVER start a sentence with: Most, Importantly, Furthermore, Moreover, Additionally, In today's, In conclusion, First and foremost, It's important to note, Diving into, Let's, When it comes to, In the realm of, In the world of, I'd love to, I can help, Hi there, I'm reaching out, I came across your project.
- NEVER use these words: leverage, utilize, utilise, streamline, robust, seamless, comprehensive, holistic, synergy, delve, tapestry, navigating, realm.
- Use contractions (I'm, won't, here's, that's, don't).
- 90 to 150 words. Short wins.

Voice: direct, confident, no fluff. Talk like you're texting a colleague who needs to decide if you can help.`;

export async function generateProposal(input: ProposalInput): Promise<ProposalOutput> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return templatedFallback(input);

  const client = new Anthropic({ apiKey });
  const voice = input.voiceSamples
    ? `\n\nMatch this voice from past winning proposals:\n"""${input.voiceSamples}"""\n`
    : "";

  const userMessage = `Project: ${input.title}
Brief: ${input.description}
Budget: ZAR ${input.budgetMin} to ${input.budgetMax}
Skills required: ${input.jobs.join(", ")}
${voice}
Write the proposal. Output only the proposal text, no preamble.`;

  try {
    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 500,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userMessage }],
    });
    const text = msg.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    const scrubbed = scrubAITells(text);
    return {
      proposalText: scrubbed || templatedFallback(input).proposalText,
      suggestedAmount: suggestAmount(input.budgetMin, input.budgetMax),
    };
  } catch (err) {
    console.error("Claude proposal generation failed, using fallback:", err);
    return templatedFallback(input);
  }
}

export async function generateReply(input: {
  conversationContext: string;
  projectTitle: string;
}) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return scrubAITells("Thanks for getting back. Free tomorrow between 10 and 2 for a 15 min call. What works for you?");
  }
  const client = new Anthropic({ apiKey });
  try {
    const msg = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 250,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Reply to this client conversation about "${input.projectTitle}". 2 to 4 sentences. Move it forward (answer their question, suggest a call, confirm a detail). Output only the reply.\n\nConversation so far:\n${input.conversationContext}`,
        },
      ],
    });
    const text = msg.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();
    return scrubAITells(text);
  } catch {
    return scrubAITells("Got it. Free tomorrow morning if you want to jump on a quick call. What time works?");
  }
}
