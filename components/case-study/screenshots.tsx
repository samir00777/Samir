import { BrowserFrame } from "@/components/ui/browser-frame";
import { projectAddress } from "@/lib/project";
import type { Project } from "@/types/content";

/** The screens after the first one, which already opens the page. */
export function Screenshots({ project }: { project: Project }) {
  const screens = project.screenshots.slice(1);
  if (screens.length === 0) return null;
  return (
    <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2">
      {screens.map((screenshot, index) => {
        const wide = screens.length % 2 === 1 && index === 0;
        return (
          <figure
            key={screenshot.src}
            data-reveal=""
            className={wide ? "flex flex-col gap-3 md:col-span-2" : "flex flex-col gap-3"}
          >
            {/* The caption says what the picture shows, so the picture itself stays silent. */}
            <BrowserFrame
              screenshot={{ ...screenshot, alt: "" }}
              address={projectAddress(project)}
              sizes={wide ? "(min-width: 1280px) 900px, 90vw" : "(min-width: 768px) 440px, 90vw"}
            />
            <figcaption className="type-small text-subtle">{screenshot.alt}</figcaption>
          </figure>
        );
      })}
    </div>
  );
}
