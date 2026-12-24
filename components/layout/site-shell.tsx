import type { ReactNode } from "react";

import { getContent, getProjects } from "@/lib/content";
import { splitEmail } from "@/lib/email";
import { getNotes } from "@/lib/notes";
import { allPages, mainNav } from "@/lib/site";

import { CommandHost } from "./command-host";
import { Footer } from "./footer";
import { Navbar } from "./navbar";

/** The navbar, footer and shortcuts around a page. */
export function SiteShell({ children }: { children: ReactNode }) {
  const profile = getContent("profile");
  const notes = getNotes();
  const hasNotes = notes.length > 0;
  const email = splitEmail(profile.email);

  return (
    <>
      <a
        href="#main"
        className="fixed top-3 left-3 z-70 -translate-y-20 rounded-sm bg-yellow px-4 py-3 font-medium text-on-yellow focus:translate-y-0 print:hidden"
      >
        Skip to the main content
      </a>
      <Navbar
        name={profile.name}
        items={mainNav(hasNotes)}
        email={email}
        resume={profile.resume_pdf}
      />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer hasNotes={hasNotes} />
      <CommandHost
        data={{
          pages: allPages(hasNotes),
          projects: getProjects().map(({ slug, title, stack, tags }) => ({
            slug,
            title,
            keywords: [...stack, ...tags],
          })),
          notes: notes.map(({ slug, title }) => ({ slug, title })),
          email,
          resume: profile.resume_pdf,
          github: profile.github,
          linkedin: profile.linkedin,
        }}
      />
    </>
  );
}
