import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { auth } from "@/auth";
import { logout } from "./actions";
import "./globals.css";

export const dynamic = "force-dynamic";

const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900", display: "swap",
});
export const metadata: Metadata = { title: "Buildemics Student Directory", description: "Student research at Buildemics." };

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = process.env.AUTH_SECRET ? (await auth())?.user : null;
  return <html lang="en"><body id="app-root" data-testid="app-root" className={`${inter.className} flex min-h-dvh flex-col bg-chalk text-ink`}>
    <nav id="navbar" data-testid="navbar" aria-label="Main" className="border-b border-ink/10 bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-10">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-xl font-bold tracking-tight"><span aria-hidden className="h-5 w-5 rotate-12 rounded-md bg-spark" />Buildemics</Link>
        <div className="flex items-center gap-4">
          <Link href="/directory" className="text-link">Directory</Link>
          {user ? <><Link href="/dashboard" className="text-link">Dashboard</Link><form action={logout}><button className="secondary">Log out</button></form></> :
            <Link href="/login" className="text-link">Log in <span aria-hidden className="ml-2">↗</span></Link>}
        </div>
      </div>
    </nav>
    <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-10 sm:px-10 sm:py-16">{children}</main>
    <footer id="site-footer" data-testid="site-footer" className="bg-deep text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-4 px-5 py-8 sm:px-10"><strong>Buildemics</strong><span>Student Research Directory</span>
        <Link href="/privacy" className="inline-flex min-h-11 items-center underline focus-visible:outline-lilac">Privacy</Link>
      </div>
    </footer>
  </body></html>;
}
