import { connection } from "next/server";
import { CatalanPrevails } from "@/components/legal/CatalanPrevails";
import Link from "@/components/LocalLink";
import { MetricsOptOut } from "@/components/MetricsOptOut";
import { BackLink, Panel } from "@/components/ui";
import { LEGAL_UPDATED_IN, OWNER, ownerNif } from "@/lib/legal";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Privacy policy",
  description:
    "What data LaCabina processes, what for, with which providers and how to exercise your rights. No accounts, no cookies, your data stays in your browser and only anonymous counters are kept.",
  path: "/privacitat",
  lang: "en",
});

// English translation of app/(ca)/privacitat/page.tsx. The Catalan page is the binding one: keep the facts identical.
export default async function Privacy() {
  await connection();
  const nif = ownerNif();
  return (
    <Panel
      eyebrow="Legal information"
      title="Privacy policy"
      lede={`In short: you do not need an account, there are no cookies and your journey stays in your browser. To measure whether the tool works, we only count events, without knowing whose they are. Last updated: ${LEGAL_UPDATED_IN.en}.`}
      className="legal"
      foot={<BackLink href="/" />}
    >
      <CatalanPrevails href="/privacitat" title="Política de privacitat" />

      <h2>Data controller</h2>
      <p>
        {OWNER.name}
        {nif && `, tax ID (NIF) ${nif}`}, {OWNER.town}. Contact: <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>.
      </p>

      <h2>What is saved and where</h2>
      <p>
        Everything you do on the journey (tasks, skills, destination, route, logbook and profile), and your municipality if you choose one at the routes step or on the resources page, is
        saved only in your browser (local storage). LaCabina has no copy of it. You can download or delete it all from the passport. There are no accounts, cookies,
        advertising or third-party analytics. A flag showing that you have already seen the flight briefing is also saved there, so that it does not open by itself
        again.
      </p>

      <h2>What is sent when you use the copilot</h2>
      <p>
        Only when you press a copilot button (suggest tasks, explain a task, draft your profile, prepare a practice flight or apply your instruction in the piloting
        workshop) is the corresponding text sent to the LaCabina server and from there to an AI provider. Before it is sent, on your device and again on the server,
        names, email addresses, phone numbers, ID numbers (DNI), IBANs and postal addresses are hidden, and you see what will be sent. The LaCabina server does not save
        these texts. If you have chosen an occupation, its ISCO code (for example, 5131) is also sent, so that the server can add the public tasks and skills of that
        occupation; your choice is saved only in your browser. On the English pages, the copilot answers in English (the request says so) and the text is processed in
        exactly the same way: same provider, servers in the European Union and nothing kept.
      </p>
      <ul>
        <li>
          <b>Purpose:</b> to generate the answer you asked for. It is not used to create profiles, assess you or make decisions about you.
        </li>
        <li>
          <b>Legal basis:</b> your consent (Article 6(1)(a) GDPR), which you give by using the copilot. You can withdraw it simply by not using it; the tool works in the
          same way with prepared answers.
        </li>
        <li>
          <b>Retention:</b> LaCabina does not keep the texts, and neither does the AI provider: it deletes them once the answer has been generated and does not use them to
          train models. Even so, do not write anything confidential.
        </li>
      </ul>

      <h2 id="comptadors">Anonymous counters to measure the tool</h2>
      <p>
        LaCabina is a prototype of Citilab&apos;s Innovative Public Procurement programme and has to show with figures whether it works. For this reason, while you go
        through the journey, your browser tells the LaCabina server when certain events happen, and each event adds 1 to a counter for that day (for example, “corrected
        lists: 12”). What is counted:
      </p>
      <ul>
        <li>
          how many task lists the copilot suggests and how many you correct before approving them (whether you edit, add or remove any, never the text);
        </li>
        <li>the time it takes to approve the list, in bands: under 2 minutes, 2 to 4, 4 to 8 or more than 8;</li>
        <li>
          the major group of the occupation you choose when you start, that is, only the first digit of the ISCO code (for example, “5” for all service and sales work), or
          the fact that you carried on without choosing one. Never the full code or the name of the occupation: this shows whether the tool reaches beyond office jobs;
        </li>
        <li>in practice flights, how many planted mistakes there were and how many you spotted, by type of mistake and by flight number (1st, 2nd, 3rd…);</li>
        <li>how many times each stage of the journey is reached;</li>
        <li>
          if you press “This doesn&apos;t look right”, which item of the public data you flagged (its identifier: for example, ILO task 5131-3, an ESCO skill or the route
          from 8332 to 5419) and the reason you choose from a closed list, never any text of yours; the identifier of a task or a route includes the code of the
          occupation it belongs to, and is used to review translations and routes. These flags are counted by month, not by day;
        </li>
        <li>
          from the flight plan in the passport, how many steps it had (from 0 to 3) the first time you take it with you (PDF or reminder) and whether the reminder is in
          2 weeks, 1 month or 3 months; never which steps you chose or your municipality;
        </li>
        <li>when you open the link of a course or a resource, only which list it is from (dated SOC courses, Consorci providers or the checked catalogue), never which one;</li>
        <li>in the final check, whether each answer is right, wrong or “I don&apos;t know”, and how many out of 5 you got right;</li>
        <li>
          if you answer them, the usability questionnaire (only the score, in bands of 10 points) and the thermometer of how you feel about AI (from 1 to 5, at boarding
          and at landing). The change between the two is calculated on your device and sent as a band: the server does not pair answers.
        </li>
      </ul>
      <p>
        No text, name, identifier, IP address, browser data or time is sent or saved: only the day. The server cannot tell which counters come from the same person. So
        that the numbers are correct, your browser remembers a few pieces of data on your device (when you started searching for your occupation, the list the copilot suggested, how many
        practice flights you have done, your answer to the first thermometer and which items you have flagged); they are deleted with “Delete everything”.
      </p>
      <ul>
        <li>
          <b>They are not personal data:</b> an aggregated counter, with no identifier, does not make it possible to identify anyone, directly or indirectly (Recital 26
          GDPR). Even so, we explain it to you and you can switch it off.
        </li>
        <li>
          <b>Purpose and legal basis:</b> to measure the project&apos;s outcome indicators (that people correct the AI, understand what the tool cannot do, find it easy
          to use…). For the technical processing of the request that carries the counter, legitimate interest in evaluating the public service being tested (Article
          6(1)(f) GDPR), with the right to object right here.
        </li>
        <li>
          <b>Where:</b> the counters are saved in our own database, on the same server as the website (Germany). They do not go through any other company.
        </li>
        <li>
          <b>Retention and publication:</b> each daily counter is deleted automatically after 18 months. The results are only published in aggregated form in the
          project report, and no figure for a group that is too small is published.
        </li>
        <li>
          <b>When nothing is counted:</b> if you tick the option below, if your browser asks not to be tracked (Global Privacy Control or Do Not Track) and when you
          look at the example journey.
        </li>
      </ul>
      <MetricsOptOut />

      <h2>Technical data</h2>
      <p>
        Like any website, the server receives the IP address and technical data of each request. They are used only to serve the website, protect it from abuse (the
        number of requests per IP address is limited over 10 minutes) and fix errors, and the server&apos;s technical logs are deleted after 14 days at most. Legal basis:
        legitimate interest in the security of the service (Article 6(1)(f) GDPR).
      </p>
      <p>
        The <b>courses with dates</b> (on the routes and on the resources page) come from the open data of the Government of Catalonia (Generalitat de Catalunya: the SOC
        and the Consorci per a la Formació Contínua). LaCabina&apos;s server downloads them every few hours, the same for everyone. Your browser asks for that whole list
        without sending anything of yours, and the courses for your occupation are picked on your device: neither your occupation nor your municipality leaves the
        browser.
      </p>

      <h2>Providers (data processors)</h2>
      <ul>
        <li>
          <b>Datalix</b> (Germany): hosting of the server the website runs on, within the European Union.
        </li>
        <li>
          <b>Cloudflare, Inc.</b> (USA): network that protects the website from attacks and makes it load faster. Requests pass through it on their way to the server,
          but are not stored there.
        </li>
        <li>
          <b>Munito AI France SAS</b> (Paris, France): open AI models that run on servers in the European Union, without keeping the texts or using them to train
          models. The data processing agreement (Article 28 GDPR) is part of its terms.
        </li>
      </ul>
      <p>
        The copilot&apos;s texts are processed in the European Economic Area. Cloudflare is a US company: if it ever had to access data from outside the EEA, it would do
        so with the safeguards provided for in the GDPR (EU-US Data Privacy Framework or standard contractual clauses).
      </p>

      <h2>Your rights</h2>
      <p>
        You can exercise your rights of access, rectification, erasure, objection, restriction and portability by writing to{" "}
        <a href={`mailto:${OWNER.email}`}>{OWNER.email}</a>. As the data of your journey is in your browser, you can also view, download and delete it directly from the
        passport. If you believe your rights have not been respected, you can complain to the Spanish Data Protection Agency (Agencia Española de Protección de Datos,{" "}
        <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
          aepd.es<span className="sr-only"> (opens in a new tab)</span>
        </a>
        ).
      </p>

      <h2>Age</h2>
      <p>LaCabina is aimed at adult workers. It is not intended for children under 16.</p>

      <p className="muted small">
        See also the <Link href="/avis-legal">legal notice</Link> and how <Link href="/transparencia-ia">AI</Link> is used.
      </p>
    </Panel>
  );
}
