"use client";

import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";

const T = messages({
  ca: {
    removeTask: (code: string) => `Treu la tasca ${code}`,
    restoreTask: (code: string) => `Recupera la tasca ${code}`,
  },
  en: {
    removeTask: (code: string) => `Remove task ${code}`,
    restoreTask: (code: string) => `Restore task ${code}`,
  },
});

/** A task as a luggage tag at check-in: its code, the content, and a button to keep it or leave it out. */
export function LuggageTag({
  code,
  children,
  on,
  onToggle,
  aside,
}: {
  code: string;
  children: React.ReactNode;
  on: boolean;
  onToggle: () => void;
  aside?: React.ReactNode;
}) {
  const t = useT(T);
  return (
    <div className={`ltag${on ? "" : " off"}`}>
      <span className="ltag-hole" aria-hidden="true" />
      <span className="ltag-code">{code}</span>
      <div className="ltag-body">
        {children}
        {aside}
      </div>
      <button type="button" className={`ltag-check${on ? " on" : ""}`} aria-pressed={on} onClick={onToggle} aria-label={on ? t.removeTask(code) : t.restoreTask(code)}>
        {on ? "✓" : "+"}
      </button>
    </div>
  );
}
