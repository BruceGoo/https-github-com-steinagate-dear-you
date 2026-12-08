"use client";

// A paid plan's place under its card. The site launches free first: nothing is
// for sale today, so this is one line saying payments are not open yet, never a
// buy button. When payments are connected the line becomes the link to that
// plan's checkout.

import type { UiStrings } from "@/lib/ui-strings";

type Props = { tierId: string; label: string; className?: string; s: UiStrings };

export default function PlanActions({ s }: Props) {
  return <p className="plan-soon">{s.payUnavailable}</p>;
}
