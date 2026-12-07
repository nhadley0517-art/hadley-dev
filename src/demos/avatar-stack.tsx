"use client";

import type { DemoProps } from "@/demos";
import { AvatarStack } from "@/registry/hadley/avatar-stack";

const people = ["Maya Chen", "Jonah Park", "Ari Stone", "Lena Ortiz", "Sam Rivera", "Theo Wright", "Noor Haddad"].map(
  (name) => ({ name }),
);

export default function Demo({ values: v }: DemoProps) {
  return (
    <div className="pt-8">
      <AvatarStack
        people={people}
        max={v.max as number}
        size={v.size as number}
        overlap={v.overlap as number}
        bounce={v.bounce as number}
        ring="#f4f4f5"
      />
    </div>
  );
}
