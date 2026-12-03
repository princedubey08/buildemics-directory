"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ResearcherToggle({ id, name, checked }: { id: string; name: string; checked: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function update(isResearcher: boolean) {
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/researcher", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isResearcher }),
      });
      if (!response.ok) throw new Error("Update failed");
      router.refresh();
      setMessage("Saved.");
    } catch {
      setMessage("Could not save. Refresh and try again.");
    } finally {
      setPending(false);
    }
  }

  return <>
    <label className="inline-flex min-h-11 items-center gap-2">
      <input type="checkbox" className="size-5 accent-spark" aria-label={`Buildemics Researcher for ${name}`}
        checked={checked} disabled={pending} onChange={event => void update(event.target.checked)} />
      {pending ? "Saving…" : checked ? "Yes" : "No"}
    </label>
    <p role="status" className="text-sm">{message}</p>
  </>;
}
