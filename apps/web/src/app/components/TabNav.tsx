"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Tab = {
  href: string;
  label: string;
  matches: (pathname: string) => boolean;
};

const tabs: Tab[] = [
  {
    href: "/inbox",
    label: "受信箱",
    matches: (pathname) =>
      pathname === "/inbox" ||
      pathname.startsWith("/inbox") ||
      pathname === "/today",
  },
  {
    href: "/decisions",
    label: "案件",
    matches: (pathname) => pathname.startsWith("/decisions"),
  },
  {
    href: "/next",
    label: "今日",
    matches: (pathname) => pathname.startsWith("/next"),
  },
  {
    href: "/me",
    label: "自分",
    matches: (pathname) =>
      pathname.startsWith("/me") || pathname.startsWith("/settings"),
  },
];

type TabNavProps = {
  onNavigate?: () => void;
};

export default function TabNav({ onNavigate }: TabNavProps) {
  const pathname = usePathname() ?? "";

  return (
    <nav className="tabNav" aria-label="メインメニュー">
      <ul className="tabList">
        {tabs.map((tab) => {
          const isActive = tab.matches(pathname);
          return (
            <li key={tab.href} className="tabItem">
              <Link
                className={`tabLink${isActive ? " tabLinkActive" : ""}`}
                href={tab.href}
                aria-current={isActive ? "page" : undefined}
                onClick={onNavigate}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
