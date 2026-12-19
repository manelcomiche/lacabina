import { NotFoundPage, notFoundMetadata } from "@/components/NotFoundPage";

export const metadata = notFoundMetadata("ca");

export default function NotFound() {
  return <NotFoundPage lang="ca" />;
}
