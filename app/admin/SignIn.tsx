"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export default function SignIn() {
  const [error, action, busy] = useActionState(signIn, "");
  return (
    <main className="gate">
      <h1>Site admin</h1>
      <form action={action}>
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? "Signing in" : "Sign in"}</button>
      </form>
    </main>
  );
}
