import { headers } from "next/headers";
import { DocumentView } from "@/components/DocumentView";
import { locales } from "@/lib/types";
import { getPublished } from "@/server/content";

export default async function NotFound() {
  const requested = (await headers()).get("x-locale");
  const doc = await getPublished("page", "404");
  return doc && <DocumentView doc={doc} kind="page" locale={locales.find((l) => l === requested) ?? "ro"} />;
}
