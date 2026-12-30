"use client";

import { useEffect, useId, useRef, useState } from "react";
import { blank, schema, type Field } from "../../lib/schema";
import { save, signOut, upload } from "./actions";

type Obj = Record<string, unknown>;
type Props = { f: Field; value: unknown; set: (v: unknown) => void };

export default function Editor({ data, version }: { data: Obj; version: string }) {
  const [site, setSite] = useState(data);
  const [ver, setVer] = useState(version);
  const [tab, setTab] = useState(schema[0].key);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; message: string }>();
  const edits = useRef(0);
  const field = schema.find((f) => f.key === tab)!;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(v: unknown) {
    edits.current++;
    setSite((s) => ({ ...s, [tab]: v }));
    setDirty(true);
    setNote(undefined);
  }

  async function onSave() {
    const at = edits.current;
    setBusy(true);
    try {
      const r = await save(site, ver);
      if (r.ok) {
        setVer(r.version!);
        if (edits.current === at) setDirty(false);
      }
      setNote(r);
    } catch {
      setNote({ ok: false, message: "Couldn’t reach the server. Your edits are still here, so try again." });
    }
    setBusy(false);
  }

  return (
    <div className="admin">
      <header>
        <h1>Site admin</h1>
        <p className={note && !note.ok ? "error" : ""} role="status">{note?.message ?? (dirty ? "You have unsaved changes." : "Everything is saved.")}</p>
        <a className="btn line" href="/" target="_blank">View site</a>
        <button type="button" className="btn" onClick={onSave} disabled={busy || !dirty}>{busy ? "Saving" : "Save"}</button>
      </header>
      <nav aria-label="Sections">
        {schema.map((f) => (
          <button key={f.key} type="button" aria-pressed={f.key === tab} onClick={() => setTab(f.key)}>{f.label}</button>
        ))}
        <form action={signOut}><button>Sign out</button></form>
      </nav>
      <main key={tab}>
        <h2>{field.label}</h2>
        {field.type === "group"
          ? <Group fields={field.fields!} value={site[tab] as Obj} set={change} />
          : <Items f={field} value={(site[tab] as Obj[]) ?? []} set={change} />}
      </main>
    </div>
  );
}

function Group({ fields, value, set }: { fields: Field[]; value: Obj; set: (v: Obj) => void }) {
  return (
    <div className="fields">
      {fields.map((f) => <Input key={f.key} f={f} value={value[f.key] ?? blank(f)} set={(v) => set({ ...value, [f.key]: v })} />)}
    </div>
  );
}

function Items({ f, value, set }: { f: Field; value: Obj[]; set: (v: Obj[]) => void }) {
  // Stable ids keep an open item open while it is edited or moved.
  const next = useRef(value.length);
  const [ids, setIds] = useState(() => value.map((_, i) => i));
  const [open, setOpen] = useState<number>();
  const [sure, setSure] = useState<number>();

  function add() {
    const id = next.current++;
    setIds([id, ...ids]);
    setOpen(id);
    set([Object.fromEntries(f.fields!.map((x) => [x.key, blank(x)])), ...value]);
  }
  function move(i: number, by: number) {
    const swap = <T,>(a: T[]) => { const b = [...a]; [b[i], b[i + by]] = [b[i + by], b[i]]; return b; };
    setIds(swap(ids));
    set(swap(value));
  }
  function remove(i: number) {
    setIds(ids.filter((_, j) => j !== i));
    set(value.filter((_, j) => j !== i));
    setSure(undefined);
  }

  return (
    <>
      <button type="button" className="btn" onClick={add}>Add {f.one}</button>
      {!value.length && <p className="empty">Nothing here yet. This part stays off the site until you add one.</p>}
      <ul className="items">
        {value.map((item, i) => {
          const id = ids[i];
          const name = String(item[f.fields!.find((x) => x.type !== "area")!.key] || `New ${f.one}`);
          return (
            <li key={id}>
              <div className="bar">
                <button type="button" className="open" aria-expanded={open === id} onClick={() => setOpen(open === id ? undefined : id)}>
                  {name}{item.draft === true && <em> (draft)</em>}
                </button>
                <button type="button" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${name} up`}>Up</button>
                <button type="button" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${name} down`}>Down</button>
                {sure === id
                  ? <button type="button" className="danger" onBlur={() => setSure(undefined)} onClick={() => remove(i)}>Yes, delete</button>
                  : <button type="button" onClick={() => setSure(id)} aria-label={`Delete ${name}`}>Delete</button>}
              </div>
              {open === id && <Group fields={f.fields!} value={item} set={(v) => set(value.map((x, j) => (j === i ? v : x)))} />}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Input({ f, value, set }: Props) {
  const id = useId();
  const v = value as string;
  const common = { id, "aria-describedby": f.help ? `${id}h` : undefined };
  const onText = (e: { target: { value: string } }) => set(e.target.value);

  if (f.type === "bool")
    return <label className="tick"><input type="checkbox" checked={value === true} onChange={(e) => set(e.target.checked)} />{f.label}</label>;

  if (f.type === "checks") {
    const on = value as string[];
    return (
      <fieldset>
        <legend>{f.label}</legend>
        {f.options!.map((o) => (
          <label className="tick" key={o}><input type="checkbox" checked={on.includes(o)} onChange={(e) => set(e.target.checked ? [...on, o] : on.filter((x) => x !== o))} />{o}</label>
        ))}
      </fieldset>
    );
  }

  let input;
  if (f.type === "area" || f.type === "lines") {
    const text = f.type === "lines" ? (value as string[]).join("\n") : v;
    const rows = Math.min(18, Math.max(f.key === "details" || f.key === "body" ? 10 : 3, text.split("\n").length + 1));
    input = <textarea {...common} rows={rows} value={text} onChange={(e) => set(f.type === "lines" ? e.target.value.split("\n") : e.target.value)} />;
  } else if (f.type === "select")
    input = <select {...common} value={v} onChange={onText}>{f.options!.map((o) => <option key={o}>{o}</option>)}</select>;
  else if (f.type === "image" || f.type === "pdf") input = <Upload f={f} id={id} value={v} set={set} />;
  else input = <input {...common} type={f.type === "url" ? "url" : f.type} value={String(value)} onChange={onText} />;

  return (
    <div className={`field ${f.type}`}>
      <label htmlFor={id}>{f.label}{f.required && " (required)"}</label>
      {f.help && <p id={`${id}h`} className="help">{f.help}</p>}
      {input}
    </div>
  );
}

// Large screenshots are shrunk in the browser before they are sent.
async function shrink(file: File) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob | null>((done) => c.toBlob(done, "image/webp", 0.85));
  return blob ? new File([blob], file.name) : file;
}

function Upload({ f, id, value, set }: Props & { id: string; value: string }) {
  const [msg, setMsg] = useState("");
  const [local, setLocal] = useState("");

  async function pick(file?: File) {
    if (!file) return;
    setMsg("Uploading");
    try {
      const ready = f.type === "image" ? await shrink(file) : file;
      if (ready.size > 3_000_000) return setMsg("That file is over 3 MB. Use a smaller one.");
      const form = new FormData();
      form.set("file", ready);
      form.set("want", f.type);
      const r = await upload(form);
      setMsg(r.message);
      if (r.ok) {
        set(r.path);
        setLocal(f.type === "image" ? URL.createObjectURL(ready) : "");
      }
    } catch {
      setMsg("That file couldn’t be uploaded. Try another one.");
    }
  }

  return (
    <div className="upload">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {value && f.type === "image" && <img src={local || value} alt="" />}
      {value && <p>{value} <button type="button" onClick={() => { set(""); setLocal(""); setMsg(""); }}>Remove</button></p>}
      <input id={id} type="file" accept={f.type === "pdf" ? "application/pdf" : "image/png,image/jpeg,image/webp"} onChange={(e) => pick(e.target.files?.[0])} />
      <p role="status">{msg}</p>
    </div>
  );
}
