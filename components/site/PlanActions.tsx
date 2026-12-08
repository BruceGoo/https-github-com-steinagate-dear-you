"use client";

import { useEffect, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type Props = { tierId: string; label: string; className?: string; s: UiStrings };

/** A plan's call to action: straight to that plan's checkout once payments are connected. */
export default function PlanActions({ tierId, label, className, s }: Props) {
  const [state, setState] = useState<"loading" | "ready" | "off">("loading");
  useEffect(() => {
    let alive = true;
    fetch("/api/pay/status")
      .then((r) => r.json())
      .then((j) => alive && setState(j && j.keysBound ? "ready" : "off"))
      .catch(() => alive && setState("off"));
    return () => {
      alive = false;
    };
  }, []);
  if (state === "loading") return <span className="plan-note" aria-hidden="true" />;
  if (state === "off") return <p className="plan-note">{s.payUnavailable}</p>;
  return (
    <a className={className ?? "btn btn-primary"} href={`/api/pay/checkout?plan=${tierId}`} data-shipsite-checkout data-product={tierId} data-shipsite-cta>
      {label}
    </a>
  );
}
