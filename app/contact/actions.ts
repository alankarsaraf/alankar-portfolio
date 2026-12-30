"use server";

import { tooMany } from "../../lib/limit";
import { site } from "../content";

export type Sent = { state: "idle" | "sent" | "error" | "mail"; message: string; mailto?: string; gmail?: string };

export async function send(_: Sent, form: FormData): Promise<Sent> {
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = get("name", 100).replace(/[\r\n]+/g, " ");
  const email = get("email", 200);
  const subject = get("subject", 150).replace(/[\r\n]+/g, " ");
  const message = get("message", 5000);

  if (get("company", 50)) return { state: "sent", message: "Thanks, your message is on its way." }; // hidden field, only bots fill it
  if (!name || !message) return { state: "error", message: "Add your name and a message." };
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) return { state: "error", message: "Check your email address so I can reply." };
  if (await tooMany("contact", 5, 60)) return { state: "error", message: `That’s a lot of messages. Email me directly at ${site.me.email}.` };

  const title = subject || `Message from ${name}`;
  const mailto = `mailto:${site.me.email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(site.me.email)}&su=${encodeURIComponent(title)}&body=${encodeURIComponent(message)}`;
  const byHand: Sent = { state: "mail", message: "One more step: your message is ready, but it has to go from your own email.", mailto, gmail };
  if (!process.env.RESEND_API_KEY) return byHand;

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Portfolio <onboarding@resend.dev>",
        to: [site.me.email],
        reply_to: email,
        subject: `Portfolio: ${title}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      }),
    });
    if (r.ok) return { state: "sent", message: "Thanks, your message is sent. I’ll reply by email." };
    console.error("Resend answered", r.status, await r.text());
  } catch (e) {
    console.error("Resend failed", e);
  }
  return byHand;
}
