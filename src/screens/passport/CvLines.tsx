"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/ui";
import { useCvMission } from "@/hooks/useCvMission";
import { useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { T } from "./texts";

/** What the last copy did: which button ("all", or "cv<n>" for a sentence) and whether the clipboard took it. */
type CopyState = { key: string; result: "copied" | "failed" } | null;

/**
 * «Frases per al teu CV o LinkedIn»: each sentence, and the whole profile, with a copy button.
 * A copy that worked says so for a moment and completes mission m4 of the chosen route; one the
 * clipboard refused says so (and asks the person to copy it by hand) and marks nothing.
 */
export function CvLines({ routeId }: { routeId: string | undefined }) {
  const { profile } = useStore();
  const t = useT(T);
  const markCvMission = useCvMission();
  const [copy, setCopy] = useState<CopyState>(null);
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined);

  const copyText = async (key: string, text: string) => {
    clearTimeout(reset.current);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      setCopy({ key, result: "failed" });
      return;
    }
    setCopy({ key, result: "copied" });
    reset.current = setTimeout(() => setCopy(null), 1500);
    markCvMission(routeId);
  };
  const state = (key: string) => (copy?.key === key ? copy.result : "idle");
  const label = (key: string, idle: string, copied: string) => ({ idle, copied, failed: t.copyFailed })[state(key)];

  return (
    <section className="pp-section">
      <h2>{t.cvTitle}</h2>
      {/* A changed button label is not announced on its own: say what happened (P06). */}
      <span className="sr-only" role="status">
        {copy?.result === "copied" ? (copy.key === "all" ? t.copiedAllSr : t.copiedOneSr) : copy?.result === "failed" ? (copy.key === "all" ? t.copyFailedAllSr : t.copyFailedOneSr) : ""}
      </span>
      {profile.cv.length ? (
        <>
          {profile.cv.map((c, i) => (
            <div key={i} className="cv-line">
              <span>{c}</span>
              <button type="button" className="btn tiny ghost no-print" aria-label={t.copyLine(i + 1)} onClick={() => copyText(`cv${i}`, c)}>
                <Icon name={state(`cv${i}`) === "copied" ? "check" : "copy"} size={13} /> {label(`cv${i}`, t.copy, t.copiedOne)}
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn tiny no-print pp-copy-all"
            onClick={() => copyText("all", [profile.headline, "", profile.about, "", ...profile.cv.map((c) => `• ${c}`)].join("\n"))}
          >
            <Icon name={state("all") === "copied" ? "check" : "copy"} size={13} /> {label("all", t.copyAll, t.copiedAll)}
          </button>
        </>
      ) : (
        <p className="muted small">{t.cvEmpty}</p>
      )}
    </section>
  );
}
