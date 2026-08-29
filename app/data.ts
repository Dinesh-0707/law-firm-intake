export type RecordPatch = Partial<{
  client: string;
  counterparty: string;
  matter: string;
  urgency: string;
  conflict: string;
  crm: string;
}>;

export type Stage = {
  id: string;
  label: string;
  time: string;
  narration: string;
  patch?: RecordPatch;
  draft?: string;
  flag?: string;
};

export type Scenario = {
  id: string;
  label: string;
  letterhead: string;
  reference: string;
  crmName: string;
  stages: Stage[];
};

export const scenarios: Scenario[] = [
  {
    id: "after-hours",
    label: "After-hours enquiry",
    letterhead: "Harlow & Bright Solicitors",
    reference: "New enquiry — web chat, 11:52 PM",
    crmName: "Clio",
    stages: [
      {
        id: "received",
        label: "Enquiry received",
        time: "11:52 PM",
        narration:
          "Prospect describes being hit by a car crossing the street two weeks ago, still in pain. No fee-earner on duty.",
        patch: { matter: "Personal injury — pedestrian RTC", urgency: "Time-sensitive (limitation period)" },
      },
      {
        id: "qualified",
        label: "Qualified",
        time: "11:53 PM",
        narration:
          "Intake takes the prospect's name and the other driver's insurer to run checks against.",
        patch: { client: "Maria Studnicka", counterparty: "Aviva (third-party insurer)" },
      },
      {
        id: "conflict",
        label: "Conflict check",
        time: "11:53 PM",
        narration: "Checked against 4,200 client and matter records. No conflict found.",
        patch: { conflict: "Clear — no conflict found" },
      },
      {
        id: "filed",
        label: "Case system updated",
        time: "11:54 PM",
        narration: "Matter created in Clio, documents requested, fee-earner assigned for 9am review.",
        patch: { crm: "Matter #PI-2291 created · synced" },
      },
      {
        id: "review",
        label: "Held for review",
        time: "11:54 PM",
        narration:
          "Nothing is sent to the prospect automatically — the enquiry and risk flags are queued for a solicitor's sign-off in the morning.",
        flag: "Awaiting solicitor review before any response is sent",
      },
    ],
  },
  {
    id: "first-draft",
    label: "Instructions → first draft",
    letterhead: "Harlow & Bright Solicitors",
    reference: "Mutual NDA — ClientCo ↔ XyzCorp",
    crmName: "Clio",
    stages: [
      {
        id: "received",
        label: "Questionnaire completed",
        time: "Commercial team",
        narration: "Client submits the structured NDA questionnaire through the intake portal.",
        patch: { matter: "Mutual NDA — ClientCo ↔ XyzCorp", urgency: "Deadline: Friday" },
      },
      {
        id: "drafting",
        label: "Drafting begins",
        time: "+1 min",
        narration: "Pulling governing law, term, and confidentiality clauses from the firm's approved library.",
        draft: "1. DEFINITIONS\n\"Confidential Information\" means any information disclosed by either party...\n\n2. GOVERNING LAW\nThis Agreement is governed by the laws of England and Wales.",
      },
      {
        id: "flagged",
        label: "Nonstandard clause flagged",
        time: "+2 min",
        narration: "Client requested a 5-year confidentiality term; firm default is 2 years.",
        draft: "\n\n3. TERM\nThe obligations under this Agreement shall survive for a period of 5 years from the Effective Date.",
        flag: "5-year term requested — firm default is 2 years",
      },
      {
        id: "filed",
        label: "Case system updated",
        time: "+2 min",
        narration: "Draft attached to the matter file, ready for a reviewing solicitor.",
        patch: { crm: "Draft NDA v1 attached to matter · pending review" },
      },
      {
        id: "review",
        label: "Held for review",
        time: "+2 min",
        narration: "The draft will not reach the client until a solicitor confirms the flagged clause.",
        flag: "Awaiting solicitor sign-off before the draft is sent",
      },
    ],
  },
];
