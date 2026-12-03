"use client";

import { useState } from "react";

export function ShareProfile({ url, title }: { url: string; title: string }) {
  const [message, setMessage] = useState("");
  async function share() {
    setMessage("");
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Profile link copied.");
    } catch {
      setMessage("Copy the profile link from your address bar.");
    }
  }

  return <div>
    <button type="button" id="btn-share" data-testid="btn-share" className="secondary" onClick={share}>Share profile</button>
    <p role="status" className="text-sm">{message}</p>
  </div>;
}
