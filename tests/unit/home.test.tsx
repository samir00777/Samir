import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import HomePage from "@/app/(site)/page";

it("says what Samir does in the headline", () => {
  render(<HomePage />);
  expect(
    screen.getByRole("heading", { level: 1, name: /I build Python backends/ }),
  ).toHaveTextContent("I build Python backends");
});
