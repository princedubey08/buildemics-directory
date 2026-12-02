"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitAccount } from "@/app/actions";

export function AccountForm({ mode, oauthError }: { mode: "login" | "signup"; oauthError?: boolean }) {
  const signup = mode === "signup";
  const title = signup ? "Create an account" : "Log in";
  const id = signup ? "btn-signup" : "btn-login";
  const [message, action, pending] = useActionState(submitAccount.bind(null, mode), "");
  return <section className="mx-auto w-full max-w-md rounded-3xl bg-white p-6 sm:p-10">
    <h1 className="mb-6 text-3xl font-semibold tracking-tight">{title}</h1>
    <form action={action} className="grid gap-4">
      <label>Email<input className="field" type="email" name="email" autoComplete="email" required /></label>
      <label>Password<input className="field" type="password" name="password" minLength={8}
        autoComplete={signup ? "new-password" : "current-password"} required /></label>
      {signup && <p className="text-sm">Use at least 8 characters.</p>}
      <button className="primary" id={id} data-testid={id} disabled={pending}>{title}</button>
      <button className="secondary" name="provider" value="google" formNoValidate disabled={pending}>Continue with Google</button>
      {(message || oauthError) && <p role="alert">{message || "Sign-in could not be completed. Try again."}</p>}
    </form>
    <Link className="text-link mt-4" href={signup ? "/login" : "/signup"}>{signup ? "Log in to an existing account" : "Create an account"}</Link>
  </section>;
}
