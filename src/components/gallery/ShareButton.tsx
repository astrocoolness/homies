import { useState } from "react";
import { Check, Share2 } from "lucide-react";

export function ShareButton({ path, label }: { path: string; label: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title: label, url });
        return;
      }
    } catch {
      // Fall through to clipboard when the share sheet is cancelled or missing.
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt("Copy this share link", url);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void share()}
      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream-2 px-3 font-display text-sm text-ink"
    >
      {copied ? <Check className="size-4 text-sage" aria-hidden /> : <Share2 className="size-4" aria-hidden />}
      {copied ? "Copied" : "Share"}
    </button>
  );
}
