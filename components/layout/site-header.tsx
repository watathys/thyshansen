"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/content/site";
import { Container } from "@/components/layout/container";
import { lightCaseStudyRoute } from "@/lib/projects";
import { cn } from "@/lib/utils";

/** Scroll distance (px) after which the header gains its translucent bar. */
const MATERIAL_THRESHOLD = 8;

/** True once the window has scrolled past the material threshold. */
function useScrolledPast(threshold: number): boolean {
  const [isPast, setIsPast] = useState(false);
  useEffect(() => {
    const update = () => setIsPast(window.scrollY > threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold]);
  return isPast;
}

/**
 * Fixed (not sticky) and transparent at the top of the page so it never sits
 * behind a solid color band of its own. Once content scrolls underneath it
 * picks up a translucent material, so the page stays faintly visible through
 * the bar instead of colliding with the nav text. The homepage hero and light case-study pages are
 * light, so the header text is dark there; every other page uses the dark
 * theme, so it stays light. Uses `usePathname` to flip the color without
 * duplicating the header.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const onToriiPage = pathname === "/MakeAToriiGate";
  const onLight =
    pathname === "/" || onToriiPage || lightCaseStudyRoute(pathname) !== null;
  // The hidden Torii Gate guide is a self-contained page — it shouldn't
  // surface a link back into the main portfolio nav.
  const navLinks = onToriiPage ? [] : site.navLinks;
  const isScrolled = useScrolledPast(MATERIAL_THRESHOLD);
  // Creatives carries its own black palette; the bar's material follows it.
  const onCreatives = pathname === "/gallery";

  return (
    <header
      data-site-header
      className={cn(
        "fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter,box-shadow] duration-300",
        onCreatives && "[--background:#000000]",
        isScrolled &&
          (onLight
            ? "material-bar-light shadow-[0_1px_0_rgba(0,0,0,0.06)]"
            : "material-bar shadow-[0_1px_0_rgba(255,255,255,0.06)]"),
      )}
    >
      <Container className="flex h-16 items-center justify-between">
        <Link
          href="/#top"
          className={cn(
            "text-eyebrow rounded-md text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
            onLight
              ? "text-zinc-900 hover:text-zinc-500"
              : "text-foreground hover:text-accent"
          )}
        >
          {site.name}
        </Link>

        <nav aria-label="Main navigation" className="flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
                className={cn(
                  "text-eyebrow rounded-md px-1 py-0.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  onLight
                    ? "text-zinc-700 hover:text-zinc-500"
                    : "text-foreground hover:text-accent"
                )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </header>
  );
}
