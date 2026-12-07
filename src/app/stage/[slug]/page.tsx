import { notFound } from "next/navigation";
import { StageView } from "@/components/stage";
import { demos } from "@/demos";
import { components } from "@/lib/components";

export const dynamicParams = false;

export function generateStaticParams() {
  return components.map((c) => ({ slug: c.slug }));
}

/** Demo mode at a URL, for screen recording. Tweaks from the query string; R replays, B swaps background. */
export default async function StagePage(props: PageProps<"/stage/[slug]">) {
  const { slug } = await props.params;
  if (!demos[slug]) notFound();
  return <StageView slug={slug} />;
}
