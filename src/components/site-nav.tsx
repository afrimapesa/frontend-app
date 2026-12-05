"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

import { SocialLinks } from "@/components/social-links";
import { BRAND } from "@/lib/site";

gsap.registerPlugin(useGSAP);

export const NAV_LINKS = [
  { href: "/", label: "Send money" },
  { href: "/bank-rates", label: "Save money" },
  { href: "/bonds", label: "Invest in bonds" },
  { href: "/insights", label: "News & insights" },
  { href: "/about", label: "About" },
] as const;

export function SiteNav() {
  return (
    // Solid background on purpose: backdrop-filter would trap the fixed mobile sheet inside the header.
    <header className="relative z-40 border-b border-line bg-paper">
      <nav
        aria-label="Main"
        className="mx-auto flex h-[4.25rem] w-full max-w-[90rem] sm:h-[4.5rem] items-center justify-between gap-6 px-4 sm:px-6 lg:px-10"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 font-display text-[1.375rem] font-bold tracking-[0.08em] sm:text-2xl"
        >
          <Mark />
          {BRAND}
        </Link>
        {/* The current URL is request data on dynamic routes: read it inside Suspense so
            the rest of the page can still be prerendered. */}
        <Suspense fallback={<NavItems activeIndex={-1} />}>
          <ActiveNavItems />
        </Suspense>
      </nav>
    </header>
  );
}

function ActiveNavItems() {
  const pathname = usePathname();
  const activeIndex = NAV_LINKS.findIndex((l) =>
    l.href === "/" ? pathname === "/" : pathname.startsWith(l.href),
  );
  return <NavItems activeIndex={activeIndex} />;
}

function NavItems({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="flex items-center gap-4">
      <DesktopLinks activeIndex={activeIndex} />
      <SocialLinks className="hidden border-l border-line pl-3 lg:flex" />
      <MobileMenu activeIndex={activeIndex} />
    </div>
  );
}

/** Official AFRIMAPESA mark: gold diamond with the outline of Africa, on navy. */
function Mark() {
  return (
    <Image
      src="/brand/afrimapesa-mark.png"
      alt=""
      width={44}
      height={44}
      priority
      className="size-10 rounded-lg sm:size-11"
    />
  );
}

/** Jade marker slides to whichever link is hovered or focused, then home to the active one. */
function DesktopLinks({ activeIndex }: { activeIndex: number }) {
  const list = useRef<HTMLUListElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  const moveTo = useCallback((index: number, instant = false) => {
    // Query the <li>s, not children: the marker itself is the list's first child.
    const item =
      list.current?.querySelectorAll<HTMLElement>(":scope > li")[index];
    if (!marker.current) return;
    if (!item) {
      // No active link (a page outside the main nav, or before the URL is known).
      gsap.to(marker.current, { autoAlpha: 0, duration: 0.2, overwrite: true });
      return;
    }
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    gsap.to(marker.current, {
      autoAlpha: 1,
      x: item.offsetLeft,
      width: item.offsetWidth,
      duration: instant || reduce ? 0 : 0.45,
      ease: "elastic.out(1, 0.75)",
      overwrite: true,
    });
  }, []);

  useGSAP(() => moveTo(activeIndex, true), {
    dependencies: [activeIndex],
    scope: list,
  });

  useEffect(() => {
    const onResize = () => moveTo(activeIndex, true);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeIndex, moveTo]);

  return (
    <ul
      ref={list}
      className="relative hidden items-center lg:flex"
      onMouseLeave={() => moveTo(activeIndex)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) moveTo(activeIndex);
      }}
    >
      <span
        ref={marker}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-0 h-9 -translate-y-1/2 rounded-full bg-accent/25"
      />
      {NAV_LINKS.map((link, i) => (
        <li key={link.href} className="relative">
          <Link
            href={link.href}
            aria-current={i === activeIndex ? "page" : undefined}
            onMouseEnter={() => moveTo(i)}
            onFocus={() => moveTo(i)}
            className="block rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap text-muted transition-colors hover:text-ink aria-[current=page]:text-ink"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Full-screen sheet: ink curtain drops, oversized links rise into place line by line. */
function MobileMenu({ activeIndex }: { activeIndex: number }) {
  const [open, setOpen] = useState(false);
  const scope = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useGSAP(
    () => {
      tl.current = gsap
        .timeline({ paused: true })
        .set("[data-sheet]", { visibility: "visible" })
        .fromTo(
          "[data-sheet]",
          { clipPath: "inset(0 0 100% 0)" },
          { clipPath: "inset(0 0 0% 0)", duration: 0.55, ease: "power4.inOut" },
        )
        .fromTo(
          "[data-sheet-link]",
          { yPercent: 110 },
          { yPercent: 0, duration: 0.6, ease: "power3.out", stagger: 0.06 },
          "-=0.2",
        )
        .fromTo(
          "[data-sheet-foot]",
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.3 },
          "-=0.3",
        );
    },
    { scope },
  );

  useEffect(() => {
    const t = tl.current;
    if (!t) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (open) {
      document.body.style.overflow = "hidden";
      if (reduce) t.progress(1);
      else t.timeScale(1).play();
      scope.current?.querySelector<HTMLElement>("[data-sheet] a")?.focus();
    } else {
      document.body.style.overflow = "";
      if (reduce) t.progress(0);
      else t.timeScale(1.6).reverse();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) {
        setOpen(false);
        button.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div ref={scope} className="lg:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
        className="relative z-50 -mr-2 grid size-11 place-items-center rounded-full"
        style={{ color: open ? "var(--paper)" : undefined }}
      >
        {/* Three bars; the outer two rotate into an X and the middle fades when open. */}
        <span aria-hidden className="relative block h-3.5 w-6">
          {[
            open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0",
            open
              ? "top-1/2 -translate-y-1/2 opacity-0"
              : "top-1/2 -translate-y-1/2",
            open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0",
          ].map((pos, i) => (
            <span
              key={i}
              className={`absolute left-0 h-0.5 w-full rounded-full bg-current transition-all duration-300 ${pos}`}
            />
          ))}
        </span>
      </button>
      <div
        id="mobile-menu"
        data-sheet
        className="invisible fixed inset-0 z-40 flex flex-col justify-between bg-ink px-6 pt-24 pb-10 text-paper"
        inert={!open}
      >
        <ul className="flex flex-col gap-2">
          {NAV_LINKS.map((link, i) => (
            <li key={link.href} className="overflow-hidden">
              <Link
                href={link.href}
                data-sheet-link
                aria-current={i === activeIndex ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="block font-display text-[clamp(2.4rem,11vw,3.5rem)] leading-[1.1] font-semibold tracking-tight aria-[current=page]:text-accent"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <SocialLinks className="-ml-2" />
        <p data-sheet-foot className="text-sm text-paper/70">
          Remittance, bank rates and sovereign yields for Nigeria, Ghana, Kenya,
          Tanzania, Egypt and South Africa.
        </p>
      </div>
    </div>
  );
}
