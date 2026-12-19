// The machine-readable side of the passport (AI Act art. 50(2)): which parts the copilot drafted,
// the Info dictionary and the XMP packet (IPTC DigitalSourceType plus the list of AI-drafted
// parts). The marking is the same in both languages; only the wording and the Info keys follow
// the document's language. scripts/check-passport.mjs reads it back from the downloaded file.

import { escapeXml as xml } from "../text";
import type { PassportText } from "./texts";
import type { PassportData } from "./types";

// IPTC NewsCodes digital source type: content made of human input combined with
// output of a trained model (here, the person's validated data plus AI-drafted texts).
const IPTC_AI_COMPOSITE = "http://cv.iptc.org/newscodes/digitalsourcetype/compositeWithTrainedAlgorithmicMedia";

/** Which parts of the passport were drafted by the copilot (machine-readable ids). */
export function aiParts(d: Pick<PassportData, "aiDrafted" | "headline" | "about" | "cv">): string[] {
  if (!d.aiDrafted) return [];
  return [d.headline && "headline", d.about && "about", d.cv.length && "cv-phrases"].filter((x): x is string => !!x);
}

/** The Info dictionary of the PDF: title, subject, author, keywords (with the AI marking) and creator. */
export function passportInfo(d: PassportData, t: PassportText) {
  const parts = aiParts(d);
  const keywords = [
    "LaCabina",
    t.kwPassport,
    t.kwAi(parts.length > 0),
    ...(parts.length ? [t.kwParts(parts), `digitalSourceType=${IPTC_AI_COMPOSITE}`] : []),
  ].join(", ");
  return {
    title: t.title(d.name),
    subject: parts.length ? t.subjectAi : t.subjectNoAi,
    author: d.name || "LaCabina",
    keywords,
    creator: "LaCabina · lacabina.cat",
  };
}

/** XMP packet for the PDF. */
export function passportXmp(d: PassportData, t: PassportText, now: Date, title: string, keywords: string): string {
  const parts = aiParts(d);
  const iso = now.toISOString();
  const ai = parts.length > 0;
  const lang = d.lang;
  return [
    `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>`,
    `<x:xmpmeta xmlns:x="adobe:ns:meta/">`,
    `<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">`,
    `<rdf:Description rdf:about=""`,
    ` xmlns:dc="http://purl.org/dc/elements/1.1/"`,
    ` xmlns:xmp="http://ns.adobe.com/xap/1.0/"`,
    ` xmlns:pdf="http://ns.adobe.com/pdf/1.3/"`,
    ` xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/"`,
    ` xmlns:lacabina="https://lacabina.cat/ns/ia/1.0/">`,
    `<dc:format>application/pdf</dc:format>`,
    `<dc:title><rdf:Alt><rdf:li xml:lang="x-default">${xml(title)}</rdf:li></rdf:Alt></dc:title>`,
    `<dc:creator><rdf:Seq><rdf:li>${xml(d.name || "LaCabina")}</rdf:li></rdf:Seq></dc:creator>`,
    `<dc:language><rdf:Bag><rdf:li>${lang}</rdf:li></rdf:Bag></dc:language>`,
    `<dc:description><rdf:Alt><rdf:li xml:lang="x-default">${xml(ai ? t.descriptionAi : t.descriptionNoAi)}</rdf:li></rdf:Alt></dc:description>`,
    `<xmp:CreatorTool>LaCabina · lacabina.cat</xmp:CreatorTool>`,
    `<xmp:CreateDate>${iso}</xmp:CreateDate>`,
    `<xmp:MetadataDate>${iso}</xmp:MetadataDate>`,
    `<pdf:Keywords>${xml(keywords)}</pdf:Keywords>`,
    ai ? `<Iptc4xmpExt:DigitalSourceType>${IPTC_AI_COMPOSITE}</Iptc4xmpExt:DigitalSourceType>` : "",
    `<lacabina:aiGenerated>${ai ? "partial" : "none"}</lacabina:aiGenerated>`,
    ai ? `<lacabina:aiGeneratedParts><rdf:Bag>${parts.map((p) => `<rdf:li>${p}</rdf:li>`).join("")}</rdf:Bag></lacabina:aiGeneratedParts>` : "",
    ai ? `<lacabina:aiVisibleMarker>*</lacabina:aiVisibleMarker>` : "",
    ai ? `<lacabina:humanReview>${xml(t.humanReview)}</lacabina:humanReview>` : "",
    // The flight plan is never part of the AI-drafted texts: the person picked each step.
    d.plan?.length
      ? `<lacabina:flightPlan rdf:parseType="Resource"><lacabina:chosenBy>person</lacabina:chosenBy><lacabina:aiGenerated>none</lacabina:aiGenerated><lacabina:steps><rdf:Seq>${d.plan.map((s) => `<rdf:li>${xml(`${s.label}: ${s.title} · ${s.url}`)}</rdf:li>`).join("")}</rdf:Seq></lacabina:steps></lacabina:flightPlan>`
      : "",
    `<lacabina:legalBasis>${t.aiActRef}</lacabina:legalBasis>`,
    `</rdf:Description>`,
    `</rdf:RDF>`,
    `</x:xmpmeta>`,
    `<?xpacket end="w"?>`,
  ]
    .filter(Boolean)
    .join("\n");
}
