import type { Site } from "../../lib/types";

/** A large photo with fact notes pinned around it. A cut-out stands on the board; any other photo gets a frame. */
export default function Portrait({ me }: { me: Site["me"] }) {
  return (
    <div className={`portrait ${me.photoStyle === "Cut-out" ? "cutout" : "framed"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={me.photo} alt={me.name} />
      {me.cards.length > 0 && <ul>{me.cards.slice(0, 3).map((c) => <li key={c}>{c}</li>)}</ul>}
    </div>
  );
}
