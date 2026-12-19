"use client";

import Link from "@/components/LocalLink";
import { useT } from "@/lib/lang-context";
import { useStore } from "@/lib/store";
import { useData } from "@/lib/use-data";
import { T } from "./texts";
import { hoursMinutes, type Passport } from "./use-passport";

/** «Quadern de vol»: every practice saved, with its date and minutes, kept on this device only. */
export function LogbookTab({ p }: { p: Passport }) {
  const { log } = useStore();
  const t = useT(T);
  const { activityTitle } = useData();
  return (
    <>
      <header>
        <span>{t.logHead(hoursMinutes(p.minutes))}</span>
        <span>{t.deviceOnly}</span>
      </header>
      <table>
        <thead>
          <tr>
            <th>{t.date}</th>
            <th>{t.flight}</th>
            <th>{t.duration}</th>
          </tr>
        </thead>
        <tbody>
          {log.map((l, i) => (
            <tr key={i}>
              <td className="mono">{l.date}</td>
              <td>{activityTitle(l.flightId)}</td>
              <td>{l.min} min</td>
            </tr>
          ))}
          {!log.length && (
            <tr>
              <td colSpan={3} className="muted">
                {t.noFlights} <Link href="/vol">{t.toSimulator}</Link>.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  );
}
