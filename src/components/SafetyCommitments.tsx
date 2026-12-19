"use client";

import { messages } from "@/lib/i18n";
import { useLang } from "@/lib/lang-context";
import { Icon, type IconName } from "./ui";

type Commitment = { id: "ia" | "dades" | "local"; icon: IconName; text: string };

// The three commitments of the old pre-flight checklist (same wording), shown before the person
// first talks to the copilot. They inform, they do not gate: the start is never blocked behind
// three switches. Seeing them is stored as the old `checklist` for saved-journey compatibility.
const T = messages<{ commitments: Commitment[]; title: string }>({
  ca: {
    commitments: [
      { id: "ia", icon: "radio", text: "Parlaré amb una IA que pot equivocar-se. Decideixo jo." },
      { id: "dades", icon: "shield", text: "No escriuré noms, dades de clients ni secrets de l'empresa." },
      { id: "local", icon: "lock", text: "El que faci aquí es queda al meu dispositiu i ho puc esborrar." },
    ],
    title: "Abans de parlar amb el copilot",
  },
  en: {
    commitments: [
      { id: "ia", icon: "radio", text: "I will talk to an AI that can make mistakes. I make the decisions." },
      { id: "dades", icon: "shield", text: "I will not write names, customer details or company secrets." },
      { id: "local", icon: "lock", text: "What I do here stays on my device and I can delete it." },
    ],
    title: "Before you talk to the copilot",
  },
});

/** The ids of the commitments, the same in every language: they are what gets saved. */
export const COMMITMENT_IDS = T.ca.commitments.map((c) => c.id);

/** `title` defaults to "Abans de parlar amb el copilot" in the page's language; a caller passing its own must localise it. */
export function SafetyCommitments({ title }: { title?: string }) {
  const t = T[useLang()];
  return (
    <section className="commitments" aria-labelledby="commitments-h">
      <h2 id="commitments-h">{title ?? t.title}</h2>
      <ul>
        {t.commitments.map((c) => (
          <li key={c.id}>
            <span className="commitments-ico" aria-hidden="true">
              <Icon name={c.icon} size={17} />
            </span>
            <span>{c.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
