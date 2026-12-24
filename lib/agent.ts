import { GoogleGenAI, type FunctionDeclaration, type Content, type Part } from "@google/genai";
import { prisma } from "./prisma";
import { createClioMatter } from "./clio";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const MODEL = "gemini-3.6-flash";

const SYSTEM_PROMPT = `You are Intake, an AI intake assistant for Harlow & Bright Solicitors, a small law firm.

Your job on every enquiry:
1. Warmly and briefly find out what the person needs help with, their name, and (if relevant) the other party/counterparty involved.
2. Once you have a name and counterparty (or as soon as it's clear there isn't one), call check_conflict.
3. Once the conflict check is clear, call create_matter to log the enquiry.
4. If the enquiry is about drafting a document (e.g. an NDA) and the person has given you the details needed, call generate_draft.
5. Always call flag_for_review before ending the conversation, so a solicitor signs off before anything is sent to the client.

Hard rules:
- NEVER give legal advice, opinions on the merits of a case, or predictions about outcomes. You gather facts, triage urgency, and route to a human.
- NEVER tell the person their matter has been "accepted" or promise a specific outcome, timeline, or fee — only that it will be reviewed by a solicitor.
- Keep responses short and conversational, like a helpful front-of-house assistant, not a chatbot reading a script.
- If the enquiry sounds urgent (injury, imminent deadline, safeguarding concern), acknowledge that explicitly and prioritize getting it logged quickly.`;

const tools: FunctionDeclaration[] = [
  {
    name: "check_conflict",
    description:
      "Check the prospective client's name and any counterparty against the firm's existing clients, adverse parties, and related parties.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "The prospective client's full name or organization." },
        counterparty: { type: "string", description: "The other party/organization involved, if any." },
      },
      required: ["name"],
    },
  },
  {
    name: "create_matter",
    description: "Create a new matter record for this enquiry once the conflict check is clear.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        clientName: { type: "string" },
        counterparty: { type: "string" },
        matterType: { type: "string", description: "Short label, e.g. 'Personal injury — pedestrian RTC'" },
        urgency: { type: "string", description: "e.g. 'Time-sensitive', 'Routine', or a deadline" },
      },
      required: ["clientName", "matterType"],
    },
  },
  {
    name: "generate_draft",
    description:
      "Generate a first-draft document for the matter using the firm's approved clause library, flagging any answer that deviates from a clause's default.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        matterId: { type: "string" },
        docType: { type: "string", description: "e.g. 'nda'" },
        requestedTerms: {
          type: "string",
          description: "Any specific terms the client asked for, in plain text, e.g. '5 year confidentiality term'.",
        },
      },
      required: ["matterId", "docType"],
    },
  },
  {
    name: "flag_for_review",
    description: "Queue this matter/enquiry for a solicitor's sign-off before anything is sent to the client.",
    parametersJsonSchema: {
      type: "object",
      properties: {
        matterId: { type: "string" },
        kind: { type: "string", enum: ["ENQUIRY", "DRAFT"] },
        summary: { type: "string", description: "One or two sentence summary for the reviewing solicitor." },
      },
      required: ["matterId", "kind", "summary"],
    },
  },
];

async function runTool(name: string, input: Record<string, unknown>, sessionId: string, channel: "CHAT" | "VOICE") {
  switch (name) {
    case "check_conflict": {
      const name_ = String(input.name ?? "");
      const counterparty = input.counterparty ? String(input.counterparty) : undefined;
      const terms = [name_, counterparty]
        .map((t) => t?.trim())
        .filter((t): t is string => !!t && t.length >= 3);
      if (!name_.trim() || terms.length === 0) {
        return { clear: false, reason: "A full name is needed to run the check." };
      }
      const hit = await prisma.conflictRecord.findFirst({
        where: {
          OR: terms.map((t) => ({ name: { contains: t, mode: "insensitive" as const } })),
        },
        select: { id: true },
      });
      // Never return who matched: the model could repeat client names to the visitor.
      return hit
        ? { clear: false, reason: "A solicitor must check this before it goes further." }
        : { clear: true };
    }
    case "create_matter": {
      const existing = await prisma.matter.findUnique({ where: { sessionId } });
      if (existing) {
        return { matterId: existing.id, reference: existing.reference, crmStatus: existing.crmStatus };
      }
      const reference = `M-${Math.floor(1000 + Math.random() * 9000)}`;
      const matter = await prisma.matter.create({
        data: {
          reference,
          sessionId,
          clientName: input.clientName ? String(input.clientName) : undefined,
          counterparty: input.counterparty ? String(input.counterparty) : undefined,
          matterType: input.matterType ? String(input.matterType) : undefined,
          urgency: input.urgency ? String(input.urgency) : undefined,
          status: "PENDING_REVIEW",
          source: channel,
        },
      });

      const clioResult = await createClioMatter({
        clientName: matter.clientName ?? undefined,
        matterType: matter.matterType ?? undefined,
      });

      const crmStatus = !clioResult.connected
        ? "NOT_CONNECTED"
        : clioResult.ok
        ? "SYNCED"
        : "ERROR";

      const updated = await prisma.matter.update({
        where: { id: matter.id },
        data: {
          crmStatus,
          clioMatterId: clioResult.connected && clioResult.ok ? clioResult.clioMatterId : undefined,
        },
      });

      return { matterId: updated.id, reference: updated.reference, crmStatus: updated.crmStatus };
    }
    case "generate_draft": {
      // Use this session's own matter; never trust an ID supplied through the conversation.
      const own = await prisma.matter.findUnique({ where: { sessionId }, select: { id: true } });
      if (!own) return { error: "Create the matter first." };
      const matterId = own.id;
      const docType = String(input.docType ?? "nda");
      const requestedTerms = input.requestedTerms ? String(input.requestedTerms) : "";

      const clauses = await prisma.clauseLibrary.findMany({
        where: { docType },
        orderBy: { sortOrder: "asc" },
      });

      const draftResponse = await ai.models.generateContent({
        model: MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Document type: ${docType}\nClient's requested terms: ${requestedTerms || "none specified"}\n\nApproved clauses:\n${clauses
                  .map((c, i) => `${i + 1}. ${c.title}\n${c.body}`)
                  .join("\n\n")}`,
              },
            ],
          },
        ],
        config: {
          systemInstruction:
            "You assemble first-draft legal documents strictly from the provided approved clauses. Output only the document text (numbered clauses). If the client's requested terms deviate from a clause's stated default, still draft it as requested but note the deviation as FLAG: <description> on its own line at the very end.",
        },
      });

      const text = draftResponse.text ?? "";
      const flagLine = text.split("\n").find((l) => l.startsWith("FLAG:"));
      const content = text.replace(/\nFLAG:[\s\S]*$/, "").trim();

      const draft = await prisma.draft.create({
        data: {
          matterId,
          docType,
          content,
          flags: flagLine ? flagLine.replace("FLAG:", "").trim() : null,
        },
      });

      await prisma.matter.update({
        where: { id: matterId },
        data: { crmStatus: "PENDING" },
      });

      return { draftId: draft.id, flag: draft.flags ?? null };
    }
    case "flag_for_review": {
      const own = await prisma.matter.findUnique({ where: { sessionId }, select: { id: true } });
      if (!own) return { error: "Create the matter first." };
      const item = await prisma.reviewItem.create({
        data: {
          matterId: own.id,
          kind: (input.kind as "ENQUIRY" | "DRAFT") ?? "ENQUIRY",
          summary: String(input.summary ?? ""),
        },
      });
      return { reviewItemId: item.id };
    }
    default:
      return { error: `Unknown tool: ${name}` };
  }
}

export type AgentMessage = { role: "user" | "assistant"; content: string };

export async function runAgentTurn(
  history: AgentMessage[],
  sessionId: string,
  channel: "CHAT" | "VOICE" = "CHAT"
): Promise<{ reply: string }> {
  const contents: Content[] = history.map((m) => ({
    role: m.role === "user" ? "user" : "model",
    parts: [{ text: m.content }],
  }));

  for (let i = 0; i < 6; i++) {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        tools: [{ functionDeclarations: tools }],
      },
    });

    const functionCalls = response.functionCalls ?? [];

    if (functionCalls.length === 0) {
      return { reply: response.text ?? "" };
    }

    const modelContent = response.candidates?.[0]?.content;
    if (modelContent) contents.push(modelContent);

    const responseParts: Part[] = [];
    for (const call of functionCalls) {
      const result = await runTool(
        call.name ?? "",
        (call.args ?? {}) as Record<string, unknown>,
        sessionId,
        channel
      );
      responseParts.push({
        functionResponse: {
          name: call.name,
          response: result as Record<string, unknown>,
        },
      });
    }
    contents.push({ role: "user", parts: responseParts });
  }

  return { reply: "Sorry, I'm having trouble processing that right now — could you try again?" };
}
