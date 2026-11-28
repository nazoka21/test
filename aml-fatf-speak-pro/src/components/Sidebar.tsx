"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, LayoutDashboard, PhoneCall, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/simulator", label: "Roleplay Simulator", icon: PhoneCall },
  { href: "/glossary", label: "FATF Glossary", icon: BookOpenText },
];

export function Sidebar() {
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <aside className="sticky top-0 z-20 flex shrink-0 flex-row items-center gap-1 overflow-x-auto bg-navy-900 px-3 py-2 text-navy-100 md:h-screen md:w-60 md:flex-col md:items-stretch md:gap-1 md:px-3 md:py-5">
      <Link href="/" className="mr-3 flex items-center gap-2 px-2 font-semibold text-white md:mb-6 md:mr-0">
        <ShieldCheck className="h-6 w-6 text-sky-300" />
        <span className="whitespace-nowrap text-sm md:text-base">AML/FATF Speak <span className="text-sky-300">Pro</span></span>
      </Link>
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex items-center gap-3 whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors",
            active(href) ? "bg-navy-700 text-white" : "hover:bg-navy-800 hover:text-white",
          )}
        >
          <Icon className="h-4 w-4" />
          <span className="hidden sm:inline">{label}</span>
        </Link>
      ))}
      <p className="mt-auto hidden px-3 text-xs leading-relaxed text-navy-400 md:block">
        Training tool. Scenarios and organisations are fictional. Not legal advice.
      </p>
    </aside>
  );
}
