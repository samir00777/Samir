export interface NavItem {
  href: string;
  label: string;
}

/** Pages in the navbar. Notes appears once at least two are published. */
export function mainNav(hasNotes: boolean): NavItem[] {
  return [
    { href: "/work", label: "Work" },
    { href: "/about", label: "About" },
    { href: "/resume", label: "Résumé" },
    ...(hasNotes ? [{ href: "/notes", label: "Notes" }] : []),
    { href: "/contact", label: "Contact" },
  ];
}

/** Every page, for the footer and the command palette. */
export function allPages(hasNotes: boolean): NavItem[] {
  return [
    { href: "/", label: "Home" },
    ...mainNav(hasNotes),
    { href: "/now", label: "Now" },
    { href: "/uses", label: "Uses" },
  ];
}

/** A nav link is active on its own page and on the pages below it. */
export function isActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
