"use client";

import { useT } from "@/lib/lang-context";
import { T } from "./texts";

/** How this step works: one line, and the details one tap away instead of in the way. */
export function HowItWorks() {
  const t = useT(T);
  return (
    <div className="howto">
      <p>
        <b>{t.recognise}</b>
        {t.recogniseRest}
      </p>
      <details className="disclosure">
        <summary>{t.how}</summary>
        <ul>
          <li>{t.how1}</li>
          <li>{t.how2}</li>
        </ul>
      </details>
    </div>
  );
}
