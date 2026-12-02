"use server";

import { hash } from "bcryptjs";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { connectDB } from "@/lib/db";
import { credentialsSchema } from "@/lib/credentials";
import { User } from "@/models/User";

function missingConfig(google = false) {
  const keys = ["AUTH_SECRET", "MONGODB_URI"];
  if (google) keys.push("AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET");
  const missing = keys.filter(key => !process.env[key]?.trim());
  return missing.length ? `Server setup required. Missing ${missing.join(", ")}.` : "";
}

export async function submitAccount(mode: "login" | "signup", _previous: string, form: FormData) {
  const google = form.get("provider") === "google";
  const error = missingConfig(google);
  if (error) return error;
  if (google) {
    await signIn("google", { redirectTo: "/dashboard" });
    return "";
  }
  const input = credentialsSchema.safeParse(Object.fromEntries(form));
  if (!input.success) return "Enter a valid email and a password of at least 8 characters (up to 72 bytes).";
  if (mode === "signup") {
    try {
      await connectDB();
      await User.init();
      await User.create({ email: input.data.email, provider: "credentials", passwordHash: await hash(input.data.password, 12) });
    } catch (cause) {
      if (cause && typeof cause === "object" && "code" in cause && cause.code === 11000) {
        return "An account with that email already exists. Log in to continue.";
      }
      console.error("Account creation failed", cause instanceof Error ? cause.name : "database error");
      return "Account creation is unavailable. Check the database connection and try again.";
    }
  }
  try {
    await signIn("credentials", { ...input.data, redirectTo: "/dashboard" });
  } catch (cause) {
    if (cause instanceof AuthError) return cause.type === "CredentialsSignin"
      ? "The email or password is incorrect." : "Login is unavailable. Check the server configuration.";
    throw cause;
  }
  return "";
}

export async function logout() {
  await signOut({ redirectTo: "/" });
}
