export function requiredEnv(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}. Set it in the server environment.`);
  return value;
}

export function isAdminEmail(email?: string | null) {
  return !!email && (process.env.ADMIN_EMAILS ?? "").split(",")
    .some(entry => entry.trim().toLowerCase() === email.toLowerCase());
}
