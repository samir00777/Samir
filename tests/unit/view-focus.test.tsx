import { act } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";

import { ViewFocus } from "@/components/recruiter/view-focus";
import { setRecruiterView } from "@/lib/recruiter-view";

it("gives the focus to the brief, also when the switch came before React had started", () => {
  vi.stubGlobal("scrollTo", vi.fn());
  const page = (
    <>
      <h1 id="brief" tabIndex={-1} />
      <h1 id="full" tabIndex={-1} />
      <ViewFocus brief="brief" full="full" />
    </>
  );
  const box = document.body.appendChild(document.createElement("div"));
  box.innerHTML = renderToString(page);
  setRecruiterView(true);
  act(() => void hydrateRoot(box, page));
  expect(document.activeElement).toHaveProperty("id", "brief");
});
