"use client";

import { useEffect, useState } from "react";
import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import { isOptedOut, setOptOut } from "@/lib/metrics";

const T = messages({
  ca: {
    title: "No comptis el meu ús.",
    text: " Aquest navegador deixarà d'enviar els comptadors anònims i les respostes dels qüestionaris opcionals. Ho pots tornar a activar aquí mateix.",
    signal: "El teu navegador ja demana no ser seguit (Global Privacy Control o Do Not Track): no es compta res.",
  },
  en: {
    title: "Do not count my use.",
    text: " This browser will stop sending the anonymous counters and the answers to the optional questionnaires. You can switch it back on right here.",
    signal: "Your browser already asks not to be tracked (Global Privacy Control or Do Not Track): nothing is counted.",
  },
});

/** "No comptis el meu ús": saved in this browser only. */
export function MetricsOptOut() {
  const [off, setOff] = useState<boolean | null>(null);
  const [signal, setSignal] = useState(false);
  const t = useT(T);

  useEffect(() => {
    setOff(isOptedOut());
    try {
      const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
      setSignal(nav.globalPrivacyControl === true || nav.doNotTrack === "1");
    } catch {}
  }, []);

  return (
    <div className="note teal metrics-optout">
      <label className="consent">
        <input
          type="checkbox"
          checked={!!off}
          disabled={off === null || signal}
          onChange={(e) => {
            setOptOut(e.target.checked);
            setOff(e.target.checked);
          }}
        />
        <span>
          <b>{t.title}</b>
          {t.text}
        </span>
      </label>
      {signal && <p className="small">{t.signal}</p>}
    </div>
  );
}
