"use client";

import { useState } from "react";
import type { Ask } from "../../lib/types";

const steps = ["Client’s request", "My questions", "User story"];

export default function Refine({ asks, title, onStep }: { asks: Ask[]; title?: boolean; onStep?: (step: number) => void }) {
  const [ask, setAsk] = useState(0);
  const [step, setStep] = useState(0);
  const a = asks[ask];

  function go(to: number) {
    setStep(to);
    onStep?.(to);
  }
  function next() {
    if (step < 2) return go(step + 1);
    setAsk((ask + 1) % asks.length);
    go(0);
  }

  return (
    <div className="paper">
      {title && <h2>How I turn a request into a user story</h2>}
      <p className="muted">Example: {a.tab}</p>
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s}>
            <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
              <b>{i + 1}</b> {s}
            </button>
          </li>
        ))}
      </ol>

      <div className="sheet" aria-live="polite" key={`${ask}-${step}`}>
        {step === 0 && (
          <>
            <p className="says">{a.from} says:</p>
            <blockquote>{a.raw}</blockquote>
            <p>This is too vague to build. A developer would have to guess.</p>
          </>
        )}
        {step === 1 && (
          <>
            <p className="says">So before anyone starts building, I ask:</p>
            <ul className="notes">{a.notes.map((n) => <li key={n}>{n}</li>)}</ul>
          </>
        )}
        {step === 2 && (
          <>
            <p className="says">With the answers, I write this for the developers:</p>
            <p className="story">{a.story}</p>
            <dl>
              <dt className="ok">It works when</dt>
              <dd>{a.passes}</dd>
              <dt className="no">If something goes wrong</dt>
              <dd>{a.fails}</dd>
            </dl>
          </>
        )}
      </div>

      <div className="next">
        <button type="button" className="btn" onClick={next}>
          {step < 2 ? `Next: ${steps[step + 1].toLowerCase().replace("client’s ", "")}` : asks.length > 1 ? "See another example" : "Start again"}
        </button>
        <span className="muted small">Made-up example</span>
      </div>
    </div>
  );
}
