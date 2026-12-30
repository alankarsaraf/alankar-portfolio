"use client";

import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState("Copy email");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("Copied");
    } catch {
      setState("Select the address above to copy it");
    }
    setTimeout(() => setState("Copy email"), 2500);
  }

  return (
    <button type="button" className="btn line" onClick={copy} aria-live="polite">
      {state}
    </button>
  );
}
