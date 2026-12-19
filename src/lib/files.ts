// Files built on the device (the passport's JSON, the Europass CV, the calendar reminder) and
// handed to the browser as downloads. Nothing is uploaded anywhere.

/** Saves text as a file through the browser's download. */
export function downloadFile(name: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Safari needs the URL alive a moment after the click.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** A unique id for a generated file (a CV, a calendar event): a random UUID where the browser has one. */
export function fileId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
