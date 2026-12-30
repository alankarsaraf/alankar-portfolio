"use client";

import { useState } from "react";
import type { ProofRow } from "../../lib/types";

export default function Proof({ proof, roles }: { proof: ProofRow[]; roles: string[] }) {
  const [role, setRole] = useState(roles[0]);
  const rows = proof.filter((p) => p.roles.includes(role));

  return (
    <>
      <div className="roles" role="group" aria-label="Role you are hiring for">
        {roles.map((r) => (
          <button key={r} type="button" aria-pressed={r === role} onClick={() => setRole(r)}>
            {r}
          </button>
        ))}
      </div>
      <table>
        <caption>Showing {rows.length} requirements for a {role}</caption>
        <thead>
          <tr><th scope="col">You need someone who can</th><th scope="col">Evidence</th><th scope="col">Where</th></tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.need}>
              <th scope="row">{p.need}</th>
              <td>{p.evidence}</td>
              <td className="where">{p.where}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
