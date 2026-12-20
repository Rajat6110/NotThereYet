"use client";

import { useActionState } from "react";
import { signIn, type AuthState } from "@/lib/actions/auth";

const initialState: AuthState = { error: null };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="text-meta-sm uppercase tracking-hair text-ink/60">
          EMAIL
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-2 w-full border border-paper-line bg-paper px-3 py-2.5 text-ink outline-none focus:border-ochre"
        />
      </div>
      <div>
        <label htmlFor="password" className="text-meta-sm uppercase tracking-hair text-ink/60">
          PASSWORD
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-2 w-full border border-paper-line bg-paper px-3 py-2.5 text-ink outline-none focus:border-ochre"
        />
      </div>

      {state.error && (
        <p role="alert" className="border-l-2 border-ochre pl-3 text-meta uppercase text-ochre-deep">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-forest px-4 py-3 text-meta uppercase tracking-meta text-paper transition-colors hover:bg-ochre disabled:opacity-50"
      >
        {pending ? "OPENING…" : "SIGN IN"}
      </button>
    </form>
  );
}