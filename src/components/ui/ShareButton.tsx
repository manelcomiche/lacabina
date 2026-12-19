"use client";

import { useEffect, useRef, useState } from "react";
import { localePath, messages } from "@/lib/i18n";
import { useLang, useT } from "@/lib/lang-context";
import { SITE } from "@/lib/seo";
import { Icon } from "./Icon";

const T = messages({
  ca: {
    share: "Comparteix LaCabina",
    shareText: "LaCabina: entén com la IA canvia la teva feina, tasca per tasca. Gratuïta, en català i sense registre.",
    copied: "Enllaç copiat: lacabina.cat",
    copyThis: "Copia aquest enllaç: lacabina.cat",
  },
  en: {
    share: "Share LaCabina",
    shareText: "LaCabina: understand how AI is changing your job, task by task. Free and with no sign-up.",
    copied: "Link copied: lacabina.cat/en",
    copyThis: "Copy this link: lacabina.cat/en",
  },
});

/**
 * "Comparteix LaCabina": the system share sheet on phones (Web Share API), a copied link
 * elsewhere. Always the public home page (in the page's language) and a fixed text: never anything from the journey.
 */
export function ShareButton({ className = "btn ghost small", label }: { className?: string; label?: string }) {
  const t = useT(T);
  const lang = useLang();
  const [msg, setMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const say = (m: string) => {
    setMsg(m);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMsg(""), 5000);
  };
  const share = async () => {
    const url = lang === "ca" ? SITE.url + "/" : SITE.url + localePath("/", lang);
    const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    if (touch && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: SITE.name, text: t.shareText, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      say(t.copied);
    } catch {
      say(t.copyThis);
    }
  };
  return (
    <>
      <button type="button" className={className} onClick={share}>
        <Icon name="share" size={15} /> {label ?? t.share}
      </button>
      <span className={`share-msg${msg ? " on" : ""}`} role="status">
        {msg}
      </span>
    </>
  );
}
