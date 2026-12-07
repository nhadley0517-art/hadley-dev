"use client";

import type { DemoProps } from "@/demos";
import { ImageFrame } from "@/registry/hadley/image-frame";

export default function Demo({ values: v }: DemoProps) {
  return (
    <ImageFrame
      src="/art/sphere.svg"
      alt="A sphere on a pale ground"
      caption="Study in weight, 2026"
      radius={v.radius as number}
      zoom={v.zoom as boolean}
    />
  );
}
