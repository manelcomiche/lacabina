"use client";

import { useEffect, useRef, useState } from "react";
import { LandingInvite, LandingSection } from "@/components/questionnaires";
import { TabPanel, Tabs } from "@/components/Tabs";
import { BackLink, Panel, ShareButton } from "@/components/ui";
import { useLanding } from "@/hooks/useLanding";
import { useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { LogbookTab } from "./LogbookTab";
import { PassportActions } from "./PassportActions";
import { PlanTab } from "./PlanTab";
import { ProfileTab } from "./ProfileTab";
import { StampsTab } from "./StampsTab";
import { T } from "./texts";
import { usePassport } from "./use-passport";

// Tab ids are also the ?tab= values of the URL (e.g. /passaport?tab=quadern), in every language.
type Tab = "perfil" | "segells" | "quadern" | "pla" | "aterratge";
const TABS: Tab[] = ["perfil", "segells", "quadern", "pla", "aterratge"];

// Step «Passaport» (/passaport): what the person takes away, in five tabs (profile, stamps,
// logbook, flight plan and the optional landing). Nothing has a public link: it can be downloaded
// as a PDF or deleted.
export default function PassportScreen() {
  const { profile, stamps, set, earn, update, literacyDone, seen } = useStore();
  const t = useT(T);
  const { STAMPS } = useData();
  const p = usePassport();
  const [tab, setTab] = useState<Tab>("perfil");
  const [landed, setLanded] = useState(false);
  // The optional landing (final check, thermometer, SUS) has its own tab; the invitation on the
  // other tabs opens it and puts focus on its heading.
  const quizDone = landed || literacyDone;
  const landing = useLanding(quizDone);
  const landingDone = landing.steps.filter((s) => s.state !== "pending").length;
  const landingHead = useRef<HTMLHeadingElement>(null);
  const [jump, setJump] = useState(0);
  useEffect(() => {
    if (!jump) return;
    landingHead.current?.scrollIntoView({ block: "nearest" });
    landingHead.current?.focus({ preventScroll: true });
  }, [jump]);
  const goLanding = () => {
    setTab("aterratge");
    setJump((n) => n + 1);
  };

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tab") as Tab | null;
    if (q && TABS.includes(q)) setTab(q);
  }, []);

  // "Ara no" on the invitation hides it for good on this device; the landing itself stays in its tab.
  // It sits after the content of the tab (below the passport card on «Perfil»), never above it.
  const inviteOff = seen.includes("aterratge");
  const invite =
    !inviteOff && tab !== "aterratge" ? (
      <LandingInvite landing={landing} onGo={goLanding} onDismiss={() => update((s) => ({ seen: [...new Set([...s.seen, "aterratge"])] }))} />
    ) : null;

  return (
    <Panel
      className="wide-panel"
      title={profile.name ? t.titleNamed(profile.name) : t.title}
      lede={t.lede}
      foot={
        <>
          <BackLink href="/vol" />
          <PassportActions p={p} />
        </>
      }
    >
      <Tabs
        className="pp-tabs no-print"
        label={t.tabsLabel}
        tabs={[
          ["perfil", t.tabProfile],
          ["segells", t.tabStamps(stamps.length, Object.keys(STAMPS).length)],
          ["quadern", t.tabLogbook],
          ["pla", t.tabPlan(p.planSteps.length)],
          ["aterratge", t.tabLanding(landingDone, landing.steps.length)],
        ]}
        selected={tab}
        onSelect={setTab}
        idPrefix="pp"
      />

      {/* Always rendered (hidden on other tabs) so the printout always includes the profile. */}
      <TabPanel idPrefix="pp" tab="perfil" className="print-block" style={{ display: tab === "perfil" ? "block" : "none" }}>
        <ProfileTab p={p} invite={tab === "perfil" && invite} />
      </TabPanel>
      {tab === "segells" && (
        <TabPanel idPrefix="pp" tab="segells">
          <StampsTab p={p} />
        </TabPanel>
      )}
      {tab === "quadern" && (
        <TabPanel idPrefix="pp" tab="quadern" className="logbook">
          <LogbookTab p={p} />
        </TabPanel>
      )}
      {tab === "pla" && (
        <TabPanel idPrefix="pp" tab="pla">
          <PlanTab p={p} landingLeft={landingDone < landing.steps.length} onLanding={goLanding} />
        </TabPanel>
      )}
      {/* «Pla de vol» already ends with its own way to the landing. */}
      {(tab === "segells" || tab === "quadern") && invite}
      {/* Mounted on every tab (hidden on the others) so half-answered questionnaires survive a look at another tab. */}
      <TabPanel idPrefix="pp" tab="aterratge" hidden={tab !== "aterratge"} className="no-print">
        <LandingSection
          ref={landingHead}
          landing={landing}
          quizDone={quizDone}
          onQuizDone={() => {
            setLanded(true);
            if (!literacyDone) set("literacyDone", true);
            earn("aterratge");
          }}
        />
        <div className="share-card">
          <p>
            <b>{t.useful}</b> {t.passItOn}
          </p>
          <ShareButton className="btn small" />
        </div>
      </TabPanel>
    </Panel>
  );
}
