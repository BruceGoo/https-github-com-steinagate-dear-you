"use client";

// The phone's menu button: it opens and closes the header's one short row of links.
// The words come in as props: a client component never reads the config.

import { useState } from "react";

export function PhoneMenu({ label, closeLabel }: { label: string; closeLabel: string }) {
  const [open, setOpen] = useState(false);
  const toggle = (next: boolean) => {
    setOpen(next);
    const header = document.querySelector<HTMLElement>("[data-chrome=header]");
    if (header) header.dataset.menu = next ? "open" : "closed";
  };
  return (
    <button
      type="button"
      className="menu-toggle"
      aria-expanded={open}
      aria-controls="phone-nav"
      onClick={() => toggle(!open)}
    >
      {open ? closeLabel : label}
    </button>
  );
}
