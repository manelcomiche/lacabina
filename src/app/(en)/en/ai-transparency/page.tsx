import { CatalanPrevails } from "@/components/legal/CatalanPrevails";
import Link from "@/components/LocalLink";
import { BackLink, Panel } from "@/components/ui";
import { GOVERNANCE_DOCS, LEGAL_UPDATED_IN, OWNER } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Use of AI",
  description:
    "LaCabina's algorithmic transparency sheet: what it uses AI for, with which data and models, what it never does, who controls the results and how it is assessed, in line with the EU AI Act.",
  path: "/transparencia-ia",
  lang: "en",
});

// English translation of app/(ca)/transparencia-ia/page.tsx. The Catalan page is the binding one: keep the facts identical.
export default function AiTransparency() {
  return (
    <Panel
      eyebrow="Legal information"
      title="How LaCabina uses AI"
      lede={`Algorithmic transparency sheet, in plain language, in line with Regulation (EU) 2024/1689 on artificial intelligence (the AI Act). Last updated: ${LEGAL_UPDATED_IN.en}.`}
      className="legal"
      foot={<BackLink href="/" />}
    >
      <CatalanPrevails href="/transparencia-ia" title="Com fa servir la IA LaCabina" />

      <h2>When you are talking to an AI</h2>
      <p>
        LaCabina&apos;s <b>copilot</b> is an AI system. The copilot&apos;s status is the first thing in the menu (“connected” or “demo mode”), and everything it
        suggests carries the label <span className="tag ia">Copilot suggestion</span> or “AI-generated”. If no model is available, the tool uses prepared answers: the
        menu says so and “Demo mode” appears next to the buttons that ask the copilot for something.
      </p>

      <h2>What it is for</h2>
      <p>
        LaCabina helps you understand how AI is changing the <b>tasks</b> of your job, recognise the skills you already use and practise reviewing texts written with AI.
        What you do here is for you alone. The copilot does five things:
      </p>
      <ul>
        <li>Understand what you say about your job and suggest tasks for you to correct.</li>
        <li>Explain in plain language what public studies say about each task.</li>
        <li>Prepare practice exercises with planted mistakes about your own tasks.</li>
        <li>Help you draft your profile and sentences for your CV, which you review and edit.</li>
        <li>
          In the <Link href="/taller">piloting workshop</Link>, apply the instruction you write to a made-up document, so that you can see what a real model does with
          it and check the result.
        </li>
      </ul>

      <h2>How it works</h2>
      <ul>
        <li>
          <b>The figures are not made by the AI.</b> The exposure readings for each task come from public sources fixed to a version: the International Labour
          Organization (Working Paper 140, 2025), Eloundou et al. (2024) and the European ESCO classification v1.2.1. Each reading shows its source. The Catalan
          translations are LaCabina&apos;s own and unofficial; the English pages show the original English texts. For any occupation, the cockpit shows the ILO score of
          each task; Eloundou et al. is only included for the pilot occupation (ISCO 4110), the only one with a mapping made by hand.
        </li>
        <li>
          <b>Nor are the skills and routes.</b> The skills come from the ESCO entry for your occupation, and the routes from the occupations that share enough essential
          skills with yours (a fixed rule, explained on the routes screen), in alphabetical order.
        </li>
        <li>
          <b>Nor are the mistakes in the exercises.</b> The server chooses them from a reviewed repertoire. The AI only rewords the text, and it is checked that the
          figures and keywords are kept.
        </li>
        <li>
          <b>In the workshop, the server provides the document.</b> You choose the assignment and write the instruction; the server adds the made-up document, and the
          AI can only work on it. Any result with figures that are not in the document is rejected. The feedback on your instruction is not given by the AI: it is a
          set of fixed checks, with no mark.
        </li>
        <li>
          <b>Models.</b> General-purpose open language models from third parties (DeepSeek, GLM and Qwen), which Munito AI runs on servers in the European Union.
          LaCabina does not train or modify them. On the English pages, the copilot answers in English and the text is processed in exactly the same way: same
          provider, servers in the European Union and nothing kept.
        </li>
        <li>
          <b>Quality control.</b> Each answer is checked before it is shown: format, language (it must be in the language of the page) and no invented data. If it does
          not pass the check, another model is tried or a prepared answer is used. In the November 2026 tests (in Catalan), 20 out of 20 answers passed the check.
        </li>
      </ul>

      <h2>What it never does</h2>
      <ul>
        <li>It does not predict whether you will lose your job, it does not score you and it does not compare you with anyone.</li>
        <li>It does not rank the routes or tell you which one is “the best”.</li>
        <li>
          It does not make decisions about you or report anything to employers or employment services. There are no accounts, no access for organisations and no
          public links.
        </li>
        <li>It does not ask for or infer gender, age, health or origin, and it does not use them to calculate anything.</li>
        <li>The exercises do not give a mark, a pass or a certificate.</li>
      </ul>

      <h2>You are in control</h2>
      <p>
        All the copilot&apos;s suggestions can be corrected, discarded or edited: the task list does not count until you approve it, you confirm the skills yourself and
        the profile is a draft that you rewrite as you like. Nothing leaves the tool unless you download it. The PDF passport marks with an asterisk the texts drafted
        with the help of AI, and the exported data indicates which texts are AI-generated.
      </p>

      <h2>Limitations and risks</h2>
      <p>
        AI models make mistakes: they can leave things out, make things up or write with errors, and the filter that hides personal data does not catch all of it.
        Always check the result and the text before sending it. The simulator teaches you exactly how to do that. The readings are about tasks and studies, not about
        you or your job: if they raise doubts, you can talk them over with a career guidance service.
      </p>

      <h2>Equality and bias</h2>
      <p>
        The note on gender is about the occupation, never about the person. Before version 1.0, the answers for 20 pairs of equivalent cases (with implicit gender,
        different language or different register) are compared to detect unjustified differences.
      </p>

      <h2>Data</h2>
      <p>
        Your journey stays in your browser. Before any text is sent to the model, names, email addresses, phone numbers, ID numbers (DNI), IBANs and postal addresses are
        hidden, and the provider does not keep it or use it to train models. The details are in the <Link href="/privacitat">privacy policy</Link>, and how it all works
        is in the <Link href="/manual">Flight manual</Link>.
      </p>

      <h2>AI Act</h2>
      <p>
        LaCabina includes the transparency measures (Article 50) and AI literacy measures (Article 4) set out in the EU regulation. It is not used to select, assess or
        make decisions about workers, and this purpose is the basis of its regulatory assessment, carried out by the owner without external legal review. This page
        does not assign any risk category to the tool.
      </p>

      <h2>Who is responsible and how it is assessed</h2>
      <ul>
        <li>
          <b>Responsible party:</b> the owner of LaCabina (see the <Link href="/avis-legal">legal notice</Link>), within Citilab&apos;s 2026 Innovative Public
          Procurement programme.
        </li>
        <li>
          <b>Assessment:</b> the project has a data protection impact assessment, a preventive analysis under the AI Act and a full transparency sheet. They are
          reviewed with every relevant change and at least once a year, and you can read them here, as PDFs in Catalan:
          <ul>
            {GOVERNANCE_DOCS.map((doc) => (
              <li key={doc.file}>
                <a href={`/documents/${doc.file}`} hrefLang="ca">
                  {doc.title.en}
                </a>{" "}
                (PDF, in Catalan)
              </li>
            ))}
          </ul>
        </li>
        <li>
          <b>Changes:</b> any new feature that changes who sees the results, what they are used for, what data is used or which AI provider is involved goes through a
          new assessment under the AI Act and the GDPR first. Every change is recorded in the{" "}
          <a href="/documents/registre-de-canvis.pdf" hrefLang="ca">
            change log
          </a>{" "}
          (in Catalan).
        </li>
      </ul>

      <h2>Reporting problems</h2>
      <p>
        If you see an answer that is wrong, biased or inappropriate, write to <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
      </p>
    </Panel>
  );
}
