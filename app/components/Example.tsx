"use client";

import { useState } from "react";
import type { Ask } from "../../lib/types";
import Background from "./Background";
import Refine from "./Refine";

const now = [
  ["Unclear", "Everyone pictures something different."],
  ["Asking", "Each answer removes a guess."],
  ["Clear", "The team knows what to build and how to check it."],
];

/** The background follows the steps: scribbles, then question marks, then ticks. */
export default function Example({ asks }: { asks: Ask[] }) {
  const [step, setStep] = useState(0);
  return (
    <section className="live">
      <Background look="Steps" step={step} />
      <div className="wrap example">
        <div>
          <h2>How I turn a request into a user story</h2>
          <p className="lead">Clients often start with one unclear sentence. Here’s what I do with it.</p>
          <p className="now" key={step}><strong>{now[step][0]}</strong> {now[step][1]}</p>
        </div>
        <Refine asks={asks} onStep={setStep} />
      </div>
    </section>
  );
}
