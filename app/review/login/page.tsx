"use client";

import { useActionState } from "react";
import { loginToReview } from "@/app/actions/review";

export default function ReviewLoginPage() {
  const [state, action, pending] = useActionState(loginToReview, undefined);

  return (
    <div className="min-h-screen bg-[#0b0e13] text-stone-100 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <p className="text-xs uppercase tracking-[0.25em] text-[#c9a227] mb-4 text-center">
          Harlow & Bright Solicitors
        </p>
        <div className="border border-stone-800 rounded-sm p-8 bg-white/[0.02]">
          <h1 className="font-serif text-2xl mb-6">Solicitor review sign-in</h1>
          <form action={action} className="flex flex-col gap-4">
            <input
              type="password"
              name="password"
              placeholder="Review password"
              className="bg-black/30 border border-stone-700 rounded-sm px-3 py-2.5 text-sm text-stone-100 placeholder:text-stone-600 focus:outline-none focus:border-[#c9a227]"
            />
            {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
            <button
              type="submit"
              disabled={pending}
              className="bg-[#c9a227] text-[#1a1508] rounded-sm py-2.5 text-sm font-medium disabled:opacity-50"
            >
              {pending ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
