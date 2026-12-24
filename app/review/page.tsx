import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasActiveSession } from "@/lib/session";
import { COOKIE_NAME } from "@/lib/reviewAuth";
import { prisma } from "@/lib/prisma";
import { clioEnabled, isClioConnected } from "@/lib/clio";
import { decideReviewItem, logoutOfReview } from "@/app/actions/review";

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  // Checked here as well as in proxy.ts, so the data does not depend on the proxy alone.
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!(await hasActiveSession(token))) redirect("/review/login");

  const items = await prisma.reviewItem.findMany({
    orderBy: { createdAt: "desc" },
    include: { matter: { include: { drafts: true } } },
  });
  const clioConnected = await isClioConnected();

  const pending = items.filter((i) => i.status === "PENDING");
  const decided = items.filter((i) => i.status !== "PENDING");

  return (
    <div className="min-h-screen bg-[#0b0e13] text-stone-100">
      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#c9a227] mb-2">
              Harlow & Bright Solicitors
            </p>
            <h1 className="font-serif text-3xl">Review queue</h1>
          </div>
          <div className="flex items-center gap-3">
            {!clioEnabled() ? null : clioConnected ? (
              <span className="text-xs text-emerald-500 border border-emerald-800/50 rounded-sm px-3 py-2">
                Clio connected
              </span>
            ) : (
              <a
                href="/api/clio/authorize"
                className="text-xs text-[#c9a227] border border-[#c9a227]/40 rounded-sm px-3 py-2 hover:bg-[#c9a227]/10"
              >
                Connect Clio
              </a>
            )}
            <form action={logoutOfReview}>
              <button className="text-xs text-stone-500 border border-stone-800 rounded-sm px-3 py-2 hover:border-stone-600">
                Sign out
              </button>
            </form>
          </div>
        </div>

        <section className="mb-14">
          <h2 className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-4">
            Pending ({pending.length})
          </h2>
          {pending.length === 0 ? (
            <p className="text-sm text-stone-600">Nothing waiting on review.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {pending.map((item) => (
                <div key={item.id} className="border border-stone-800 rounded-sm p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs text-stone-500">
                        {item.kind} · Matter {item.matter?.reference ?? "—"}
                        {item.matter?.clientName ? ` · ${item.matter.clientName}` : ""}
                      </p>
                      <p className="text-sm text-stone-100 mt-1">{item.summary}</p>
                      {item.matter?.drafts?.length ? (
                        <pre className="mt-3 text-xs text-stone-400 bg-black/30 border border-stone-800 rounded-sm p-3 whitespace-pre-wrap">
                          {item.matter.drafts[item.matter.drafts.length - 1].content}
                        </pre>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <form action={decideReviewItem.bind(null, item.id, "APPROVED")}>
                      <button className="text-xs bg-[#c9a227] text-[#1a1508] rounded-sm px-3 py-1.5 font-medium">
                        Approve
                      </button>
                    </form>
                    <form action={decideReviewItem.bind(null, item.id, "REJECTED")}>
                      <button className="text-xs border border-stone-700 text-stone-300 rounded-sm px-3 py-1.5">
                        Reject
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xs uppercase tracking-[0.2em] text-stone-500 mb-4">
            Decided ({decided.length})
          </h2>
          {decided.length === 0 ? (
            <p className="text-sm text-stone-600">Nothing decided yet.</p>
          ) : (
            <div className="flex flex-col gap-2">
              {decided.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-sm border-b border-stone-900 py-2"
                >
                  <span className="text-stone-400">
                    {item.matter?.reference ?? "—"} — {item.summary}
                  </span>
                  <span
                    className={item.status === "APPROVED" ? "text-emerald-500" : "text-red-500"}
                  >
                    {item.status.toLowerCase()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
