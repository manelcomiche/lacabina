import { useEffect, useState } from "react";
import { dayInCatalonia } from "@/lib/dates";
import { CATALOGUE_VERIFIED } from "@/lib/resources";

/**
 * The day dated editions are checked against. It starts at the catalogue date so the
 * server render and the first client render agree, then moves to today after mounting.
 */
export function useToday(): string {
  const [day, setDay] = useState(CATALOGUE_VERIFIED);
  useEffect(() => setDay(dayInCatalonia()), []);
  return day;
}
