import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Clock } from "@/components/layout/clock";
import { CommandHost } from "@/components/layout/command-host";
import { Navbar } from "@/components/layout/navbar";
import { RecruiterToggle } from "@/components/layout/recruiter-toggle";
import { joinEmail, splitEmail } from "@/lib/email";
import { addRecent, isTyping, readRecent } from "@/lib/palette";
import { recruiterViewScript } from "@/lib/recruiter-script";
import { setRecruiterView, useRecruiterView } from "@/lib/recruiter-view";
import { allPages, isActive, mainNav } from "@/lib/site";

const push = vi.fn();
let pathname = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push }),
}));
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "dark", setTheme: vi.fn() }),
}));
vi.mock("next/dynamic", () => ({ default: () => () => <div>Palette is open</div> }));

const email = splitEmail("samir@example.com");

beforeEach(() => {
  pathname = "/";
  push.mockClear();
  localStorage.clear();
  delete document.documentElement.dataset.view;
  window.history.replaceState(null, "", "/");
});

describe("site map", () => {
  it("adds Notes only once notes are published", () => {
    expect(mainNav(false).map((item) => item.label)).toEqual([
      "Work",
      "About",
      "Résumé",
      "Contact",
    ]);
    expect(mainNav(true).map((item) => item.href)).toContain("/notes");
    expect(allPages(false)[0]).toEqual({ href: "/", label: "Home" });
  });

  it("marks a page and the pages below it as active", () => {
    expect(isActive("/work/gainzfit", "/work")).toBe(true);
    expect(isActive("/workshop", "/work")).toBe(false);
    expect(isActive("/work", "/")).toBe(false);
    expect(isActive("/", "/")).toBe(true);
  });
});

describe("email", () => {
  it("splits an address and puts it back together", () => {
    expect(email).toEqual(["samir", "example.com"]);
    expect(joinEmail(email)).toBe("samir@example.com");
  });
});

describe("recent items", () => {
  it("keeps the last four without repeats", () => {
    ["a", "b", "c", "a", "d", "e"].forEach(addRecent);
    expect(readRecent()).toEqual(["e", "d", "a", "c"]);
  });

  it("survives broken storage", () => {
    localStorage.setItem("recent", "{broken");
    expect(readRecent()).toEqual([]);
  });
});

describe("isTyping", () => {
  it("is true in form fields only", () => {
    expect(isTyping(document.createElement("textarea"))).toBe(true);
    expect(isTyping(document.createElement("button"))).toBe(false);
    expect(isTyping(null)).toBe(false);
  });
});

describe("Recruiter view", () => {
  const run = () => new Function(recruiterViewScript)();

  it("remembers the choice and tells every listener", () => {
    const { result } = renderHook(() => useRecruiterView());
    act(() => setRecruiterView(true));
    expect(result.current).toBe(true);
    expect(localStorage.getItem("view")).toBe("recruiter");
    act(() => setRecruiterView(false));
    expect(result.current).toBe(false);
  });

  it("starts from the address or the remembered choice, before the first paint", () => {
    run();
    expect(document.documentElement.dataset.view).toBeUndefined();
    window.history.replaceState(null, "", "/?view=recruiter");
    run();
    expect(document.documentElement.dataset.view).toBe("recruiter");
    delete document.documentElement.dataset.view;
    window.history.replaceState(null, "", "/");
    run();
    expect(document.documentElement.dataset.view).toBe("recruiter");
  });

  it("switches on the home page and goes there from other pages", () => {
    const { rerender } = render(<RecruiterToggle />);
    const button = screen.getByRole("button", { name: "Recruiter view" });
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(push).not.toHaveBeenCalled();

    pathname = "/work";
    rerender(<RecruiterToggle />);
    expect(button).toHaveAttribute("aria-pressed", "false");
    fireEvent.click(button);
    expect(push).toHaveBeenCalledWith("/");
    expect(document.documentElement.dataset.view).toBe("recruiter");
  });
});

describe("Navbar", () => {
  const scrollTo = (y: number) => {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    fireEvent.scroll(window);
  };

  it("hides on the way down, returns on the way up and marks the page", () => {
    pathname = "/work/gainzfit";
    render(<Navbar name="Samir" items={mainNav(false)} email={email} resume="/cv.pdf" />);
    const header = screen.getByRole("banner");
    expect(screen.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
    scrollTo(400);
    expect(header).toHaveAttribute("data-hidden");
    scrollTo(300);
    expect(header).not.toHaveAttribute("data-hidden");
    scrollTo(0);
  });
});

describe("CommandHost", () => {
  const data = {
    pages: [],
    projects: [],
    notes: [],
    email,
    resume: "/cv.pdf",
    github: "https://github.com",
    linkedin: "https://linkedin.com",
  };
  const isOpen = () => screen.queryByText("Palette is open") !== null;

  it("opens with Ctrl K and closes with it", () => {
    render(<CommandHost data={data} />);
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(isOpen()).toBe(true);
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(isOpen()).toBe(false);
  });

  it("opens with a slash, but not while someone is typing", () => {
    render(
      <>
        <input aria-label="Name" />
        <CommandHost data={data} />
      </>,
    );
    fireEvent.keyDown(screen.getByLabelText("Name"), { key: "/" });
    expect(isOpen()).toBe(false);
    fireEvent.keyDown(document.body, { key: "/" });
    expect(isOpen()).toBe(true);
  });

  it("switches the Recruiter view with R and announces it", () => {
    render(<CommandHost data={data} />);
    fireEvent.keyDown(document.body, { key: "r" });
    expect(screen.getByRole("status")).toHaveTextContent("Recruiter view on");
    fireEvent.keyDown(document.body, { key: "r" });
    expect(screen.getByRole("status")).toHaveTextContent("Recruiter view off");
    fireEvent.keyDown(document.body, { key: "r", ctrlKey: true });
    expect(screen.getByRole("status")).toHaveTextContent("Recruiter view off");
  });
});

describe("Clock", () => {
  it("shows the time in Ahmedabad", () => {
    vi.useFakeTimers({ now: new Date("2026-12-24T11:02:00Z") });
    render(<Clock city="Ahmedabad" timeZone="Asia/Kolkata" />);
    expect(screen.getByText("16:32")).toBeVisible();
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByText("16:33")).toBeVisible();
    vi.useRealTimers();
  });
});
