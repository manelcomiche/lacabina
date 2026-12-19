import { notFound } from "next/navigation";

// Any URL no page answers: show this language's 404 page inside its own layout.
export default function Missing() {
  notFound();
}
