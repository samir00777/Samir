import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BookingForm } from "@/components/react/booking-form";
import { ConsentPanel } from "@/components/react/consent-panel";
import { PostcodeChecker } from "@/components/react/postcode-checker";
import { checkCoverage, isPostcode } from "@/lib/postcode";

const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const type = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("postcodes", () => {
  it("reads whole postcodes and first halves, in any case and spacing", () => {
    for (const text of ["SW1A 1AA", " sw1a1aa ", "sw1a"]) {
      expect(checkCoverage(text)).toMatchObject({
        code: "SW1A",
        region: { name: "Central & West London" },
      });
    }
    expect(checkCoverage("M1 1AE")).toEqual({ code: "M1", region: undefined });
  });

  it("refuses everything else", () => {
    for (const text of ["", "London", "12345", "SW1A 1A"]) expect(checkCoverage(text)).toBeNull();
    expect(isPostcode("SW1A 1AA")).toBe(true);
    expect(isPostcode("SW1A")).toBe(false);
  });
});

it("the postcode checker answers, and explains a wrong entry", () => {
  render(<PostcodeChecker />);
  type("UK postcode", "kt1 1aa");
  click("Check coverage");
  expect(screen.getByRole("status")).toHaveTextContent(
    "KT1 is covered: South West London & Surrey",
  );
  click("M1 1AE");
  expect(screen.getByRole("status")).toHaveTextContent("M1 is not covered yet");
  type("UK postcode", "nowhere");
  click("Check coverage");
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
  expect(screen.getByLabelText("UK postcode")).toBeInvalid();
});

it("the cookie settings keep analytics off until someone agrees", () => {
  render(<ConsentPanel />);
  const saved = screen.getByRole("status");
  expect(saved).toBeEmptyDOMElement();
  click("Settings");
  expect(screen.getByRole("checkbox", { name: "Analytics" })).not.toBeChecked();
  click("Save choices");
  expect(saved).toHaveTextContent("analytics off");
  click("Accept");
  expect(saved).toHaveTextContent("analytics on");
  click("Reject");
  expect(saved).toHaveTextContent("analytics off");
});

it("the booking form names every mistake, then passes", async () => {
  render(<BookingForm />);
  click("Check the booking");
  expect(await screen.findByText("Choose at least one time.")).toBeVisible();
  expect(screen.getByLabelText("Name")).toBeInvalid();
  expect(screen.queryByRole("status")).toBeNull();

  type("Name", "Asha");
  type("UK mobile", "07700 900123");
  type("Postcode", "SW1A 1AA");
  fireEvent.click(
    within(screen.getByRole("group", { name: "Best times" })).getByLabelText("Weekends"),
  );
  click("Check the booking");
  expect(await screen.findByRole("status")).toHaveTextContent("nothing was sent");
});
