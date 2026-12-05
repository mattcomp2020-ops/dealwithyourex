"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/clients", label: "Clients" },
];

export function AdminNav({ newMessages }: { newMessages: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Owner sections" className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1 border-b-2 border-ink/10">
        {tabs.map((t) => {
          const active = t.href === "/admin" ? pathname === "/admin" : pathname.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-0.5 inline-flex items-center gap-2 border-b-[3px] px-4 py-3 text-sm font-bold transition-colors ${
                  active ? "border-pink text-ink" : "border-transparent text-muted hover:text-ink"
                }`}
              >
                {t.label}
                {t.href === "/admin/messages" && newMessages > 0 && (
                  <span className="rounded-full bg-pink px-2 py-0.5 text-xs font-bold tabular-nums text-white">
                    {newMessages}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
