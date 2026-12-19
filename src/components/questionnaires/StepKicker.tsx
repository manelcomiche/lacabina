/** "Pas 1 de 3" above each questionnaire of the landing, so the person knows where they are. */
export function StepKicker({ step }: { step?: string }) {
  return step ? <p className="q-step">{step}</p> : null;
}
