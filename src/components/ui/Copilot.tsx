"use client";

import { messages } from "@/lib/i18n";
import { useT } from "@/lib/lang-context";
import { modelAttr, type AiMeta } from "@/lib/store";
import { Icon } from "./Icon";
import { PlaneGlyph } from "./PlaneGlyph";

const T = messages({
  ca: {
    metaDemo: "Mode demostració: resposta preparada, sense IA",
    metaAi: "Generat per IA · revisa-ho abans de fer-ho servir",
    copilot: "Copilot · IA",
    copilotDemo: "mode demostració",
    copilotLive: "pot equivocar-se",
    thinking: "El copilot està pensant…",
  },
  en: {
    metaDemo: "Demo mode: prepared answer, no AI",
    metaAi: "AI-generated · check it before you use it",
    copilot: "Copilot · AI",
    copilotDemo: "demo mode",
    copilotLive: "can make mistakes",
    thinking: "The copilot is thinking…",
  },
});

/** The label under a text the copilot wrote, with the machine-readable marks of AI Act art. 50.2. */
export function AiMetaLine({ meta }: { meta: AiMeta | null }) {
  const t = useT(T);
  if (!meta) return null;
  return (
    <p className="ai-meta" data-generat-per-ia={!meta.simulated} data-model={modelAttr(meta)}>
      {meta.simulated ? t.metaDemo : t.metaAi}
    </p>
  );
}

// The copilot speaks like a radio transmission from the right seat.
export function Copilot({ children, meta, loading }: { children?: React.ReactNode; meta?: AiMeta | null; loading?: boolean }) {
  const t = useT(T);
  return (
    <div className="copilot" role="note" aria-live="polite" data-generat-per-ia={meta ? !meta.simulated : undefined} data-model={meta?.model ?? undefined}>
      <div className="avatar">
        <PlaneGlyph size={17} color="#F6EFE1" />
      </div>
      <div className="copilot-body">
        <div className="who">
          <Icon name="radio" size={12} /> {t.copilot} · {meta?.simulated ? t.copilotDemo : t.copilotLive}
        </div>
        {loading ? (
          <p className="typing">
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span className="sr-only">{t.thinking}</span>
          </p>
        ) : (
          <div className="copilot-text">{children}</div>
        )}
      </div>
    </div>
  );
}
