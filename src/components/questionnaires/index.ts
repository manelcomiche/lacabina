// Final check, SUS and emotional thermometer (texts in lib/questionnaires.ts, word for word
// the paper version: only the UI around them lives here). Answers stay on screen only; what is
// counted is a band or a yes/no per question, and only once per device (see lib/metrics.ts).
// The English texts change nothing that is counted: the same ids, answers and values.
//
// On the passport the three of them make up the "Aterratge": an optional block that says why
// it matters, how long it takes and how far the person has got. Nothing here blocks the
// passport, and nothing asks twice: "Ara no" closes a questionnaire for good on this device.
export { LandingInvite, LandingSection } from "./Landing";
export { Thermometer } from "./Thermometer";
