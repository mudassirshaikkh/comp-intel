"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Salaries" },
  { href: "/compare", label: "Compare" },
  { href: "/submit", label: "Submit" },
  { href: "/tasks", label: "Tasks" },
];

export default function Navbar() {
  const pathname = usePathname();
  // The Tasks module ships its own dark, AI-Orbit-styled header (see
  // src/app/tasks/layout.tsx) so it isn't boxed in by CompIntel's light navbar.
  if (pathname?.startsWith("/tasks")) return null;

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight text-neutral-900">
          Comp<span className="text-blue-600">Intel</span>
        </Link>
        <nav className="flex gap-1">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-1.5 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
