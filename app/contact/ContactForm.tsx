"use client";

import { useActionState, useState } from "react";
import { send, type Sent } from "./actions";

const start: Sent = { state: "idle", message: "" };

export default function ContactForm() {
  const [r, action, busy] = useActionState(send, start);
  // Kept in state so a failed send doesn't wipe what was typed.
  const [v, setV] = useState({ name: "", email: "", subject: "", message: "" });
  const bind = (k: keyof typeof v) => ({
    id: k, name: k, value: v[k],
    onChange: (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value }),
  });

  if (r.state === "sent") return <p className="sent" role="status">{r.message}</p>;
  return (
    <form className="form" action={action}>
      <div><label htmlFor="name">Name</label><input {...bind("name")} autoComplete="name" maxLength={100} required /></div>
      <div><label htmlFor="email">Email</label><input {...bind("email")} type="email" autoComplete="email" maxLength={200} required /></div>
      <div className="wide"><label htmlFor="subject">Subject (optional)</label><input {...bind("subject")} maxLength={150} /></div>
      <div className="wide"><label htmlFor="message">Message</label><textarea {...bind("message")} rows={7} maxLength={5000} required /></div>
      <div className="trap" aria-hidden="true"><label>Company<input name="company" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="wide">
        <button className="btn" disabled={busy}>{busy ? "Sending" : "Send message"}</button>
        <p className="formnote" role="alert">
          {r.message}
        </p>
        {r.mailto && (
          <p className="btns">
            <a className="btn" href={r.gmail} target="_blank" rel="noreferrer">Send with Gmail</a>
            <a className="btn line" href={r.mailto}>Use my email app</a>
          </p>
        )}
      </div>
    </form>
  );
}
