import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Dashboard() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return <section id="dashboard-panel" data-testid="dashboard-panel" className="rounded-3xl bg-lavender p-8">
    <h1 className="text-3xl font-semibold">Your dashboard</h1>
    <p className="mt-4">Signed in as {session.user.email}</p>
    {session.user.role === "admin" && <Link href="/admin" className="text-link">Open admin area</Link>}
  </section>;
}
