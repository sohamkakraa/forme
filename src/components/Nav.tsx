"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useForme } from "@/context/FormeContext";
import FormeLogo from "./FormeLogo";

export default function Nav() {
  const pathname = usePathname();
  const { wardrobe, profile } = useForme();
  const isLanding = pathname === "/";

  const navItems = [
    { key: "profile", href: "/profile", enabled: true },
    { key: "studio", href: "/studio", enabled: !!profile.gender },
    { key: "wardrobe", href: "/wardrobe", enabled: true },
    { key: "source", href: "/source", enabled: wardrobe.length > 0 },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 flex justify-between items-center
        px-6 py-5 md:px-10 transition-all duration-300
        ${isLanding
          ? "bg-transparent"
          : "bg-forme-snow/95 backdrop-blur-xl border-b border-black/5"
        }`}
    >
      <Link href="/">
        <FormeLogo light={isLanding} />
      </Link>

      <div className="flex gap-6 md:gap-8 items-center">
        {!isLanding && (
          <div className="hidden sm:flex gap-4 md:gap-6 text-xs tracking-widest font-body">
            {navItems.map(({ key, href, enabled }) => (
              <Link
                key={key}
                href={enabled ? href : "#"}
                className={`uppercase pb-1 transition-all duration-300
                  ${pathname === href
                    ? "text-forme-ink border-b border-forme-ink"
                    : "text-gray-400 border-b border-transparent"
                  }
                  ${enabled ? "cursor-pointer hover:text-forme-ink" : "opacity-30 cursor-default pointer-events-none"}
                `}
              >
                {key}
              </Link>
            ))}
          </div>
        )}

        {/* Mobile nav */}
        {!isLanding && (
          <div className="flex sm:hidden gap-3 text-[10px] tracking-wider font-body">
            {navItems.slice(0, 3).map(({ key, href, enabled }) => (
              <Link
                key={key}
                href={enabled ? href : "#"}
                className={`uppercase ${pathname === href ? "text-forme-ink" : "text-gray-400"}
                  ${!enabled && "opacity-30 pointer-events-none"}`}
              >
                {key.slice(0, 4)}
              </Link>
            ))}
          </div>
        )}

        {wardrobe.length > 0 && (
          <Link
            href="/wardrobe"
            className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] cursor-pointer
              ${isLanding
                ? "bg-forme-snow text-forme-ink"
                : "bg-forme-ink text-forme-snow"
              }`}
          >
            {wardrobe.length}
          </Link>
        )}
      </div>
    </nav>
  );
}
