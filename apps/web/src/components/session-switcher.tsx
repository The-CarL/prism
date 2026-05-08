"use client";

import type { DevAuthMode } from "../lib/session";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

const modes: Array<{ mode: DevAuthMode; label: string }> = [
  { mode: "anonymous", label: "Visitor" },
  { mode: "user", label: "User" },
  { mode: "admin", label: "Admin" }
];

export function SessionSwitcher({ mode }: { mode: DevAuthMode }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function selectMode(nextMode: DevAuthMode) {
    startTransition(async () => {
      await fetch("/api/auth/dev-session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ mode: nextMode })
      });
      router.refresh();
    });
  }

  return (
    <div className="session-switcher" aria-label="Local auth mode">
      {modes.map((entry) => (
        <button
          aria-pressed={entry.mode === mode}
          className={entry.mode === mode ? "active" : undefined}
          disabled={isPending}
          key={entry.mode}
          onClick={() => selectMode(entry.mode)}
          type="button"
        >
          {entry.label}
        </button>
      ))}
    </div>
  );
}
