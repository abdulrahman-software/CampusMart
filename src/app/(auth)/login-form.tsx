"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action}>
      <label htmlFor="login-email">Email</label>
      <input autoComplete="email" className="input" id="login-email" name="email" type="email" required />
      <label htmlFor="login-password">Password</label>
      <input autoComplete="current-password" className="input" id="login-password" name="password" type="password" required />
      <input name="next" type="hidden" value={next} />
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="btn" disabled={pending}>{pending ? "Signing in..." : "Sign in"}</button>
    </form>
  );
}
