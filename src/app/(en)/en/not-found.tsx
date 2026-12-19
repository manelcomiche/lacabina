import { NotFoundPage, notFoundMetadata } from "@/components/NotFoundPage";

export const metadata = notFoundMetadata("en");

export default function NotFound() {
  return <NotFoundPage lang="en" />;
}
