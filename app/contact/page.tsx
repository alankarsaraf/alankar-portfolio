import type { Metadata } from "next";
import CopyEmail from "../components/CopyEmail";
import Background from "../components/Background";
import Shell from "../components/Shell";
import { site } from "../content";
import ContactForm from "./ContactForm";

export const metadata: Metadata = { title: `Contact ${site.me.name}` };

export default function Contact() {
  const { me, home } = site;
  return (
    <Shell at="/contact">
      <section className="contact">
        <Background look={home.background} />
        <div className="wrap split">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {me.photo && <img className="photo" src={me.photo} alt={me.name} />}
            <h1>{home.contactTitle}</h1>
            <p className="lead">{home.contactText}</p>
            <a className="address" href={`mailto:${me.email}`}>{me.email}</a>
            <p className="btns">
              <CopyEmail email={me.email} />
              {me.linkedin && <a className="btn line" href={me.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
              {me.github && <a className="btn line" href={me.github} target="_blank" rel="noreferrer">GitHub</a>}
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
    </Shell>
  );
}
