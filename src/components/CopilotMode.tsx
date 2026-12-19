"use client";

import { useCopilotStatus } from "@/lib/copilot-client";
import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import styles from "./CopilotMode.module.css";

const T = messages({
  ca: {
    title: "No hi ha cap model d'IA connectat: el copilot fa servir respostes preparades i res no surt d'aquest dispositiu.",
    label: "Mode demostració",
  },
  en: {
    title: "No AI model is connected: the copilot uses prepared answers and nothing leaves this device.",
    label: "Demo mode",
  },
});

/**
 * «Mode demostració»: a small badge to put next to a button that asks the copilot. It only shows
 * when no model is connected (prepared answers, nothing leaves the device); nothing while the
 * status is being checked or when the copilot is live. The full status is at the top of the menu.
 */
export function CopilotMode({ className = "" }: { className?: string }) {
  const status = useCopilotStatus();
  const t = useT(T);
  if (!status || status.enabled) return null;
  return (
    <span className={`${styles.badge} ${className}`} title={t.title}>
      <span className={styles.dot} aria-hidden="true" />
      {t.label}
    </span>
  );
}
