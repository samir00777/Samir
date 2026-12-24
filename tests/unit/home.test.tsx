import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import HomePage from "@/app/page";

it("shows who the site belongs to", () => {
  render(<HomePage />);
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Samir Karavadara");
});
