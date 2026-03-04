"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/data", label: "Data" },
  { href: "/physics", label: "Physics" },
  { href: "/feedback", label: "Feedback" },
  { href: "/breathing", label: "Breathing" },
];

export default function TopNav() {
  const pathname = usePathname();

  return (
    <nav className="top-nav">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={isActive ? "nav-link active" : "nav-link"}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
