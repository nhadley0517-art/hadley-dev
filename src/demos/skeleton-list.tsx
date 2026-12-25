"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/registry/hadley/button";
import { SkeletonList, type SkeletonRow } from "@/registry/hadley/skeleton-list";
import { tap, useAutoplay, wait } from "./_press";

const pages: SkeletonRow[][] = [
  [
    { id: "ines", title: "Ines Ortega", meta: "Joined 2 minutes ago", initials: "IO" },
    { id: "ruth", title: "Ruth Okafor", meta: "Joined 9 minutes ago", initials: "RO" },
    { id: "sam", title: "Sam Whitlock", meta: "Joined 14 minutes ago", initials: "SW" },
    { id: "yuki", title: "Yuki Tanaka", meta: "Joined an hour ago", initials: "YT" },
  ],
  [
    { id: "leo", title: "Leo Marchetti", meta: "Joined just now", initials: "LM" },
    { id: "amara", title: "Amara Diallo", meta: "Joined just now", initials: "AD" },
    { id: "ines", title: "Ines Ortega", meta: "Joined 3 minutes ago", initials: "IO" },
    { id: "ruth", title: "Ruth Okafor", meta: "Joined 10 minutes ago", initials: "RO" },
  ],
];

export default function Demo() {
  const root = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);

  // Stands in for a request.
  useEffect(() => {
    if (!loading) return;
    const id = setTimeout(() => {
      setPage((p) => (p + 1) % pages.length);
      setLoading(false);
    }, 1800);
    return () => clearTimeout(id);
  }, [loading]);

  useAutoplay(async (alive) => {
    await wait(1600);
    if (alive()) await tap(root.current?.querySelector("button"));
    await wait(3400);
  });

  return (
    <div ref={root} className="flex w-[408px] flex-col items-center gap-3 p-6 text-[#13181b] dark:text-white">
      <SkeletonList items={loading ? undefined : pages[page]} className="rounded-[24px] bg-white px-5 py-2 dark:bg-[#1b2125]" />
      <Button size="sm" variant="quiet" aria-disabled={loading} onClick={() => setLoading(true)}>
        Load again
      </Button>
    </div>
  );
}
