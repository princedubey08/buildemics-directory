import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ResearcherToggle } from "@/components/ResearcherToggle";
import { connectDB } from "@/lib/db";
import { Profile } from "@/models/Profile";

export const dynamic = "force-dynamic";

export default async function Admin() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "admin") redirect("/dashboard");

  await connectDB();
  const profiles = await Profile.find({}, { name: 1, slug: 1, consent: 1, published: 1, isResearcher: 1 })
    .sort({ name: 1, _id: 1 }).lean();

  return <section>
    <h1 className="mb-6 text-3xl font-semibold">Student administration</h1>
    <div className="overflow-x-auto rounded-2xl border border-ink/20 bg-white">
      <table id="admin-table" data-testid="admin-table" className="w-full min-w-[40rem] text-left text-sm">
        <thead className="bg-lavender">
          <tr>{["Name", "Slug", "Consent", "Published", "Researcher"].map(label =>
            <th key={label} scope="col" className="px-4 py-3">{label}</th>)}</tr>
        </thead>
        <tbody>
          {profiles.map(profile => {
            const id = profile._id.toString();
            const name = profile.name || profile.slug || "Unnamed student";
            return <tr key={id} className="border-t border-ink/10">
              <th scope="row" className="px-4 py-2 font-medium">{name}</th>
              <td className="break-all px-4 py-2">{profile.slug || "Pending first publish"}</td>
              <td className="px-4 py-2">{profile.consent ? "Yes" : "No"}</td>
              <td className="px-4 py-2">{profile.published ? "Yes" : "No"}</td>
              <td className="px-4 py-2"><ResearcherToggle id={id} name={name} checked={profile.isResearcher === true} /></td>
            </tr>;
          })}
          {profiles.length === 0 && <tr><td colSpan={5} className="p-4">No student profiles yet.</td></tr>}
        </tbody>
      </table>
    </div>
  </section>;
}
