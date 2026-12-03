"use client";

import { useEffect, useState, type FormEvent } from "react";
import { cardSchema, gradeLevels, maxPdfBytes, type Card, type Privacy, type Project } from "@/lib/profile";

type Props = { initial: Card; privacy: Privacy; consent: boolean; published: boolean };
const blankProject: Project = { title: null, description: null, link: null };
const fields = { name: "Name", school: "School", grade: "Grade", headline: "Headline", about: "About and research" } as const;
const id = (value: string) => ({ id: value, "data-testid": value });
const lines = (text: string) => text.split("\n").map(s => s.trim()).filter(Boolean);

export function ProfileEditor(props: Props) {
  const [card, setCard] = useState(props.initial);
  const [privacy, setPrivacy] = useState(props.privacy);
  const [consent, setConsent] = useState(props.consent);
  const [published, setPublished] = useState(props.published);
  const [resume, setResume] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [toast, setToast] = useState<{ message: string; success: boolean } | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function cleanCard() {
    return { ...card, skills: lines(card.skills.join("\n")), subjects: lines(card.subjects.join("\n")),
      links: lines(card.links.join("\n")), projects: card.projects.filter(p => p.title || p.link || p.description) };
  }

  async function update(action: "consent" | "save" | "publish" | "unpublish") {
    setBusy(true);
    setMessage("");
    const details = action === "consent" ? { enabled: !consent } :
      action === "unpublish" ? {} : { card: cleanCard(), privacy };
    try {
      const response = await fetch("/api/profile", { method: "PATCH",
        headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...details }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setConsent(result.consent);
      setPublished(result.published);
      setMessage({ consent: result.consent ? "Consent recorded." : "Consent withdrawn. Your profile is private.",
        save: "Private draft saved.", publish: "Profile published.", unpublish: "Profile unpublished." }[action]);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not update your profile. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function generate() {
    if (generating || busy) return;
    if (resume && resume.size > maxPdfBytes) {
      setToast({ success: false, message: "This file is too large. Choose a PDF no larger than 4 MB." });
      return;
    }
    setGenerating(true);
    setToast(null);
    try {
      const data = new FormData();
      if (resume) data.set("resume", resume);
      data.set("projects", JSON.stringify(cleanCard().projects));
      const response = await fetch("/api/ai/generate", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) {
        if (typeof result?.error?.message !== "string") throw new Error();
        setToast({ success: false, message: result.error.message });
        return;
      }
      const draft = cardSchema.parse(result.card);
      setCard(draft);
      setToast({ success: true, message: result.notice?.message ?? "Your draft is ready. Review the fields before saving or publishing." });
    } catch {
      setToast({ success: false, message: "We couldn’t load your draft. Check your connection and try again, or fill in your profile manually." });
    } finally {
      setGenerating(false);
    }
  }

  function editProject(index: number, key: keyof Project, value: string) {
    setCard({ ...card, projects: card.projects.map((p, i) => i === index ? { ...p, [key]: value || null } : p) });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const button = (event.nativeEvent as SubmitEvent).submitter;
    void update(button?.id === "btn-publish" ? "publish" : "save");
  }

  return <div className="mt-6 grid gap-6">
    <section {...id("consent-panel")} className="rounded-2xl border border-ink/20 bg-lavender p-5">
      <h2 className="text-xl font-semibold">Directory visibility</h2>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2">
        <input {...id("consent-toggle")} type="checkbox" checked={consent} disabled={busy}
          className="peer sr-only" onChange={() => void update("consent")} />
        <span aria-hidden {...(consent ? id("consent-toggle-on") : {})}
          className={`flex h-6 w-11 shrink-0 items-center rounded-full p-1 peer-focus-visible:ring-2 peer-focus-visible:ring-spark peer-focus-visible:ring-offset-2 ${consent ? "justify-end bg-spark" : "bg-ink/50"}`}>
          <span className="h-4 w-4 rounded-full bg-white" />
        </span>
        Show my profile in the Buildemics public directory.
      </label>
      <p className="text-sm">Turning this off also unpublishes your profile.</p>
      <p className="mt-3 font-semibold" aria-live="polite">{published ? "Published" : "Private draft"}</p>
      {published && <button className="secondary mt-3" disabled={busy} onClick={() => void update("unpublish")}>Unpublish</button>}
    </section>

    <section className="rounded-2xl bg-white p-5">
      <h2 className="text-xl font-semibold">Generate a draft</h2>
      <p className="my-3 text-sm">Use a resume, the projects entered below, or both. Generating sends the extracted text and project details to Groq and replaces the fields in the editor. Your PDF is never stored.</p>
      <label className="block">Resume PDF (up to 4 MB)
        <input {...id("resume-upload")} type="file" accept=".pdf,application/pdf" disabled={generating}
          className="mt-1 block min-h-11 w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border file:border-spark file:bg-white file:px-4 file:text-spark"
          onChange={e => setResume(e.target.files?.[0] ?? null)} />
      </label>
      <button {...id("btn-generate-card")} type="button" className="primary mt-3" disabled={generating || busy}
        aria-busy={generating} onClick={generate}>{generating ? "Reading your resume..." : "Generate profile draft"}</button>
      {toast && <div {...id("toast-message")} role="alert" aria-live="polite"
        className={`fixed inset-x-4 bottom-4 z-50 flex items-center gap-3 rounded-xl border-l-4 border-spark p-3 text-ink shadow-lg sm:left-auto sm:right-6 sm:max-w-md ${toast.success ? "bg-lavender" : "bg-white"}`}>
        <p className="min-w-0 flex-1 break-words">{toast.message}</p>
        <button type="button" aria-label="Close notification" className="secondary min-w-11 shrink-0 px-3"
          onClick={() => setToast(null)}>Close</button>
      </div>}
    </section>

    <form {...id("profile-edit-form")} onSubmit={submit} className="rounded-2xl bg-white p-5">
      <h2 className="mb-4 text-xl font-semibold">Review your profile</h2>
      <fieldset disabled={generating || busy} className="grid min-w-0 gap-4">
        {(Object.keys(fields) as (keyof typeof fields)[]).map(key => <label key={key}>{fields[key]}
          {key === "about" ? <textarea className="field py-2" rows={4} value={card[key] ?? ""}
            onChange={e => setCard({ ...card, [key]: e.target.value || null })} /> :
            <input className="field" value={card[key] ?? ""} onChange={e => setCard({ ...card, [key]: e.target.value || null })} />}
        </label>)}
        <label>Grade level
          <select className="field" value={card.gradeLevel}
            onChange={e => setCard({ ...card, gradeLevel: e.target.value as Card["gradeLevel"] })}>
            {gradeLevels.map(level => <option key={level}>{level}</option>)}
          </select>
        </label>
        {(["skills", "subjects", "links"] as const).map(key => <label key={key}>
          {{ skills: "Skills", subjects: "Subjects", links: "Links (full URLs)" }[key]} · one per line
          <textarea className="field py-2" rows={2} value={card[key].join("\n")}
            onChange={e => setCard({ ...card, [key]: e.target.value.split("\n") })} />
        </label>)}
        <fieldset {...id("project-form")} className="grid min-w-0 gap-3">
          <legend className="mb-2 text-lg font-semibold">Projects</legend>
          {card.projects.map((project, index) => <div key={index} className="grid gap-2 rounded-xl bg-lavender p-4">
            <h3 className="font-medium">Project {index + 1}</h3>
            {(["title", "link", "description"] as const).map(key => <label key={key}>
              {{ title: "Project title", link: "Project URL", description: "Short description" }[key]}
              <input className="field" type={key === "link" ? "url" : "text"} value={project[key] ?? ""}
                onChange={e => editProject(index, key, e.target.value)} />
            </label>)}
            <button className="text-link justify-self-start" type="button"
              onClick={() => setCard({ ...card, projects: card.projects.filter((_, i) => i !== index) })}>Remove project</button>
          </div>)}
          <button type="button" className="secondary justify-self-start" disabled={card.projects.length >= 20}
            onClick={() => setCard({ ...card, projects: [...card.projects, blankProject] })}>Add project</button>
        </fieldset>
        <fieldset><legend className="text-lg font-semibold">Privacy</legend>
          {(["hideSchool", "hideEmail"] as const).map(key => <label key={key} className="flex min-h-11 items-center gap-3">
            <input {...id(key === "hideSchool" ? "privacy-hide-school" : "privacy-hide-email")} type="checkbox"
              className="size-5 accent-spark" checked={privacy[key]} onChange={e => setPrivacy({ ...privacy, [key]: e.target.checked })} />
            {key === "hideSchool" ? "Hide my school name" : "Hide my email address"}
          </label>)}
        </fieldset>
        <p className="text-sm">Save as a private draft, or publish your reviewed profile with directory consent.</p>
        <div className="flex flex-wrap gap-3">
          <button {...id("btn-save-profile")} className="primary" type="submit">Save private draft</button>
          <button {...id("btn-publish")} className="primary" type="submit" disabled={!consent}>Publish profile</button>
        </div>
      </fieldset>
    </form>
    <p role="status" className="whitespace-pre-line font-medium">{message}</p>
  </div>;
}
