import { AccountForm } from "@/components/AccountForm";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  return <AccountForm mode="login" oauthError={!!(await searchParams).error} />;
}
