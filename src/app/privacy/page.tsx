import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy | Buildemics Student Directory" };

export default function Privacy() {
  return <article className="mx-auto grid max-w-2xl gap-5 rounded-2xl bg-white p-6 sm:p-10">
    <h1 className="text-3xl font-semibold">Privacy</h1>
    <section className="grid gap-2">
      <h2 className="text-xl font-semibold">Data we collect</h2>
      <p>We collect your name, account email, and profile fields such as your school, grade, skills, projects, and links. If you generate a draft from a resume, we extract its text in memory. We do not store the PDF.</p>
    </section>
    <section className="grid gap-2">
      <h2 className="text-xl font-semibold">Draft generation</h2>
      <p>When you request a draft, Groq processes your extracted resume text and any project details you submit. You can review and edit the result before publishing.</p>
    </section>
    <section className="grid gap-2">
      <h2 className="text-xl font-semibold">Public profiles</h2>
      <p>Your profile becomes public only when you give consent and publish it. You can withdraw consent or unpublish at any time from your dashboard. You can also hide your school and email.</p>
    </section>
    <section className="grid gap-2">
      <h2 className="text-xl font-semibold">Contact</h2>
      <p>Privacy contact email: princekumardiwedi5319@gmail.com</p>
    </section>
  </article>;
}
