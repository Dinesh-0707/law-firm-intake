import CaseFile from "./CaseFile";
import LiveChat from "./LiveChat";

const OLD_WAY = [
  "Enquiries land after hours and wait until Monday for a reply",
  "Fee-earners spend evenings drafting instead of billing",
  "Conflict checks happen after a partner has already looked at the file",
  "Routine documents bury higher-value client work",
];

const NEW_WAY = [
  "Every enquiry is qualified within seconds, day or night",
  "First drafts are ready before a fee-earner opens the file",
  "Conflict checks run automatically, before anyone looks",
  "Nothing reaches a client without a solicitor's sign-off",
];

const FEATURES = [
  {
    n: "01",
    title: "24/7 intake",
    body: "Every enquiry — web, phone, or email — is qualified the moment it arrives.",
  },
  {
    n: "02",
    title: "Conflict checks before a human looks",
    body: "Runs against your client and matter records automatically, before a file lands on anyone's desk.",
  },
  {
    n: "03",
    title: "Case system, filled automatically",
    body: "Client details, matter type, and urgency are written straight into Clio or your practice system.",
  },
  {
    n: "04",
    title: "Answers become first drafts",
    body: "Structured questionnaires produce a usable draft, not a blank page.",
  },
  {
    n: "05",
    title: "Your own clause library",
    body: "Drafts are built from the firm's approved clauses and defaults — never a generic template.",
  },
  {
    n: "06",
    title: "Human review, built in",
    body: "Every enquiry and draft is held for a solicitor's sign-off before anything is sent.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0b0e13] text-stone-100">
      <header className="max-w-5xl mx-auto px-6 pt-28 pb-20">
        <p className="text-xs uppercase tracking-[0.25em] text-[#c9a227] mb-6">
          AI intake for small law firms
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl leading-tight max-w-2xl">
          The enquiry that goes cold overnight was never coming back.
        </h1>
        <p className="mt-6 text-stone-400 max-w-xl leading-relaxed">
          Intake qualifies leads and runs conflict checks around the clock, fills your case
          system automatically, and turns instructions into a first draft — with a solicitor&rsquo;s
          sign-off on everything before it goes out.
        </p>
      </header>

      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="grid sm:grid-cols-2 border border-stone-800 rounded-sm overflow-hidden">
          <div className="p-8 border-b sm:border-b-0 sm:border-r border-stone-800">
            <p className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-5">Without intake automation</p>
            <ul className="space-y-4">
              {OLD_WAY.map((line) => (
                <li key={line} className="flex gap-3 text-sm text-stone-400">
                  <span className="text-red-500/70 mt-0.5">–</span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <div className="p-8 bg-[#c9a227]/[0.04]">
            <p className="text-xs uppercase tracking-[0.2em] text-[#c9a227] mb-5">With Intake</p>
            <ul className="space-y-4">
              {NEW_WAY.map((line) => (
                <li key={line} className="flex gap-3 text-sm text-stone-200">
                  <span className="text-[#c9a227] mt-0.5">+</span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="mb-8 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl">Talk to Intake</h2>
            <p className="text-stone-500 mt-2 text-sm">
              This is the real thing — a live Claude agent, a real conflict-check database, and a
              real matter file that fills itself in as you talk.
            </p>
          </div>
          <a
            href="/review"
            className="text-xs uppercase tracking-wide text-[#c9a227] border border-[#c9a227]/40 rounded-sm px-3 py-2 hover:bg-[#c9a227]/10 transition shrink-0"
          >
            Solicitor review queue →
          </a>
        </div>
        <LiveChat />
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24">
        <div className="mb-8">
          <h2 className="font-serif text-2xl sm:text-3xl">Example: a matter file, opened by Intake</h2>
          <p className="text-stone-500 mt-2 text-sm">
            A scripted walkthrough of the same idea, for a quick look without typing.
          </p>
        </div>
        <CaseFile />
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24">
        <h2 className="font-serif text-2xl sm:text-3xl mb-10">What Intake does on every enquiry</h2>
        <div className="divide-y divide-stone-800 border-t border-b border-stone-800">
          {FEATURES.map((f) => (
            <div key={f.n} className="flex gap-6 py-6">
              <span className="font-serif text-[#c9a227] text-lg w-8 shrink-0">{f.n}</span>
              <div>
                <p className="text-sm font-semibold text-stone-100">{f.title}</p>
                <p className="text-sm text-stone-500 mt-1 leading-relaxed">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="max-w-5xl mx-auto px-6 pb-24">
        <div className="border border-[#c9a227]/30 bg-[#c9a227]/[0.05] rounded-sm px-8 py-12 text-center">
          <h2 className="font-serif text-2xl">Stop losing enquiries to the clock.</h2>
          <p className="text-stone-400 mt-3 max-w-xl mx-auto text-sm leading-relaxed">
            This is a portfolio demo of an AI intake automation concept for small law firms —
            built to show the end-to-end flow from enquiry to a reviewed, actioned matter.
          </p>
        </div>
      </footer>
    </div>
  );
}
