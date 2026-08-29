export type Speaker = "prospect" | "agent" | "system";

export type RecordPatch = Partial<{
  client: string;
  counterparty: string;
  matter: string;
  urgency: string;
  conflict: string;
  crm: string;
  note: string;
}>;

export type ScriptLine = {
  speaker: Speaker;
  text: string;
  patch?: RecordPatch;
};

export type Scenario = {
  id: string;
  label: string;
  tagline: string;
  crmName: string;
  lines: ScriptLine[];
};

export const scenarios: Scenario[] = [
  {
    id: "after-hours",
    label: "After-hours enquiry",
    tagline: "11:52 PM · Web chat enquiry · Harlow & Bright Solicitors",
    crmName: "Clio",
    lines: [
      {
        speaker: "system",
        text: "New web chat enquiry — outside office hours. No fee-earner available.",
      },
      {
        speaker: "agent",
        text: "Hi, thanks for reaching out to Harlow & Bright. I'm Intake — can you tell me briefly what's happened?",
      },
      {
        speaker: "prospect",
        text: "I was hit by a car crossing the street two weeks ago, still in pain.",
        patch: { matter: "Personal injury — pedestrian RTC", urgency: "Time-sensitive (limitation period)" },
      },
      {
        speaker: "agent",
        text: "I'm sorry to hear that. Could I get your full name, and the other driver's insurer if you have it?",
      },
      {
        speaker: "prospect",
        text: "Maria Studnicka. The insurer is Aviva.",
        patch: { client: "Maria Studnicka", counterparty: "Aviva (third-party insurer)" },
      },
      {
        speaker: "system",
        text: "Running conflict check against 4,200 client and matter records…",
      },
      {
        speaker: "system",
        text: "No conflict found ✅ — Aviva is not an existing client, no adverse matters on file.",
        patch: { conflict: "Clear — no conflict found" },
      },
      {
        speaker: "agent",
        text: "Good news, we're able to act for you. I've logged this as a new enquiry for review first thing tomorrow.",
      },
      {
        speaker: "system",
        text: "Syncing to Clio…",
      },
      {
        speaker: "system",
        text: "Synced ✅ Matter #PI-2291 created, documents requested, fee-earner assigned for 9am review.",
        patch: { crm: "Matter #PI-2291 created · synced" },
      },
      {
        speaker: "agent",
        text: "You're all set, Maria — someone will call you tomorrow morning. Anything else I should note for them?",
      },
      {
        speaker: "prospect",
        text: "No, that's everything, thank you.",
      },
      {
        speaker: "system",
        text: "Enquiry summary and risk flags emailed to assigned fee-earner. Nothing sent to the client without human review.",
        patch: { note: "Held for human sign-off — no auto-response sent to prospect" },
      },
    ],
  },
  {
    id: "first-draft",
    label: "Instructions → first draft",
    tagline: "Questionnaire completed · Commercial team · Harlow & Bright",
    crmName: "Clio",
    lines: [
      {
        speaker: "system",
        text: "Client questionnaire completed via intake portal.",
        patch: { matter: "Mutual NDA — ClientCo ↔ XyzCorp" },
      },
      {
        speaker: "agent",
        text: "Thanks for completing the questionnaire — this is Intake. I'll turn your answers into a first draft now.",
      },
      {
        speaker: "prospect",
        text: "Great, we need it signed by Friday if at all possible.",
        patch: { urgency: "Deadline: Friday" },
      },
      {
        speaker: "agent",
        text: "Understood. Pulling governing law, term, and confidentiality clauses from Harlow & Bright's approved clause library.",
      },
      {
        speaker: "system",
        text: "Drafting…",
      },
      {
        speaker: "system",
        text: "Draft generated from 6 firm-approved clauses. 1 clause flagged as nonstandard: requested 5-year term vs. firm default of 2 years.",
        patch: { note: "Flagged: 5-year confidentiality term (firm default is 2 years)" },
      },
      {
        speaker: "agent",
        text: "Your draft is ready. I've flagged the term length since it's outside the usual range — a solicitor will confirm before anything goes out.",
      },
      {
        speaker: "prospect",
        text: "Perfect, thank you.",
      },
      {
        speaker: "system",
        text: "Draft and flag routed to reviewing solicitor. Client will not receive anything until sign-off.",
        patch: { crm: "Draft NDA v1 attached to matter · pending solicitor review" },
      },
    ],
  },
];
