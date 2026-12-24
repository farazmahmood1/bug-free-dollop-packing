"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ orders, messages }: { orders: number; messages: number }) {
  const path = usePathname();
  const inMessages = path.startsWith("/admin/messages"), inAccounts = path.startsWith("/admin/accounts");
  const items = [
    { href: "/admin", name: "Orders", count: orders, here: !inMessages && !inAccounts },
    { href: "/admin/messages", name: "Messages", count: messages, here: inMessages },
    { href: "/admin/accounts", name: "Business accounts", count: 0, here: inAccounts },
  ];
  return (
    <nav aria-label="Admin" className="flex flex-wrap gap-x-6 gap-y-2">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={i.here ? "page" : undefined} className={i.here ? "whitespace-nowrap font-semibold underline decoration-orange decoration-2 underline-offset-8" : "nav-link whitespace-nowrap"}>
          {i.name}
          {i.count > 0 && <span className="ml-2 inline-block rounded-full bg-orange px-2 py-0.5 text-sm font-semibold">{i.count}<span className="sr-only"> new</span></span>}
        </Link>
      ))}
    </nav>
  );
}
