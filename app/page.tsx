import IntakeDemo from "./IntakeDemo";

const PROBLEMS = [
  {
    stat: "Overnight",
    title: "enquiries go cold",
    body: "A prospect messages at 9pm, gets no reply until Monday, and instructs a firm that answered first.",
  },
  {
    stat: "Billable hours",
    title: "lost to drafting",
    body: "Fee-earners spend evenings on first drafts that a clause library and a template could produce in minutes.",
  },
  {
    stat: "Buried",
    title: "in document work",
    body: "Routine intake, NDAs, and letters of engagement pile up behind higher-value client work.",
  },
];

const FEATURES = [
  {
    title: "24/7 intake, always on",
    body: "Every enquiry — web, phone, or email — is picked up instantly and qualified, day or night.",
  },
  {
    title: "Conflict checks before a human looks",
    body: "Runs against your client and matter records automatically, so nothing lands on a desk unchecked.",
  },
  {
    title: "Auto-fills the case system",
    body: "Client details, matter type, and urgency are written straight into Clio or your practice system.",
  },
  {
    title: "Turns answers into first drafts",
    body: "Structured questionnaires become a usable first draft, not a blank page for a fee-earner to start from.",
  },
  {
    title: "Firm-specific clause library",
    body: "Drafts pull from your own approved clauses and defaults — not a generic template.",
  },
  {
    title: "Human review built in",
    body: "Nothing goes to a client automatically. Every enquiry and draft is routed for sign-off before it's sent.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(52,211,153,0.08),_transparent_60%)]" />

      <header className="relative max-w-6xl mx-auto px-6 pt-24 pb-16 text-center">
        <p className="inline-flex items-center gap-2 text-xs font-medium text-emerald-300 bg-emerald-400/10 border border-emerald-400/20 rounded-full px-3 py-1 mb-6">
          Built for small law firms
        </p>
        <h1 className="text-4xl sm:text-6xl font-semibold tracking-tight text-white leading-[1.05]">
          The enquiry that goes cold<br className="hidden sm:block" /> overnight was never coming back.
        </h1>
        <p className="mt-6 text-lg text-zinc-400 max-w-2xl mx-auto">
          Intake is an AI intake agent that qualifies leads and runs conflict checks 24/7, fills your
          case system automatically, and turns instructions into a first draft — with a human sign-off
          on everything before it goes out.
        </p>
      </header>

      <section className="relative max-w-6xl mx-auto px-6 pb-20">
        <div className="grid sm:grid-cols-3 gap-4">
          {PROBLEMS.map((p) => (
            <div key={p.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <p className="text-2xl font-semibold text-red-400 mb-2">{p.stat}</p>
              <p className="text-sm font-semibold text-zinc-100">{p.title}</p>
              <p className="text-sm text-zinc-500 mt-1.5 leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative max-w-6xl mx-auto px-6 pb-24">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold text-white">See it handle a real enquiry</h2>
          <p className="text-zinc-500 mt-2">Switch scenarios below — the matter record fills itself in as the intake happens.</p>
        </div>
        <IntakeDemo />
      </section>

      <section className="relative max-w-6xl mx-auto px-6 pb-24">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-semibold text-white">What Intake does on every enquiry</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <p className="text-sm font-semibold text-emerald-300">{f.title}</p>
              <p className="text-sm text-zinc-500 mt-1.5 leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative max-w-6xl mx-auto px-6 pb-20 text-center">
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.04] px-8 py-12">
          <h2 className="text-2xl font-semibold text-white">Stop losing enquiries to the clock.</h2>
          <p className="text-zinc-400 mt-2 max-w-xl mx-auto">
            This is a portfolio demo of an AI intake automation concept for small law firms —
            built to show the end-to-end flow from enquiry to a reviewed, actioned matter.
          </p>
        </div>
      </footer>
    </div>
  );
}
