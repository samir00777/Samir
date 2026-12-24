import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { projectBadges } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CodeTabs } from "@/components/ui/code-tabs";
import { CopyButton } from "@/components/ui/copy-button";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { Receipt } from "@/components/ui/receipt";
import { SmartLink } from "@/components/ui/smart-link";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { ToastHost } from "@/components/ui/toast-host";
import { Tooltip } from "@/components/ui/tooltip";
import { showToast } from "@/lib/toast";

import { matchingQueries } from "./setup";

const setTheme = vi.fn();
let resolvedTheme = "dark";
vi.mock("next-themes", () => ({ useTheme: () => ({ resolvedTheme, setTheme }) }));

describe("SmartLink", () => {
  it("keeps pages in the tab and opens other sites safely in a new one", () => {
    render(
      <>
        <SmartLink href="/work">Work</SmartLink>
        <SmartLink href="https://github.com/samir00777">GitHub</SmartLink>
        <SmartLink href="mailto:a@b.c">Email</SmartLink>
      </>,
    );
    const github = screen.getByRole("link", { name: /^GitHub ?\(opens in a new tab\)$/ });
    expect(github).toHaveAttribute("rel", "noopener noreferrer");
    expect(github).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: "Work" })).not.toHaveAttribute("target");
    expect(screen.getByRole("link", { name: "Email" })).not.toHaveAttribute("target");
  });
});

describe("Receipt", () => {
  it("links public proof and explains private code", () => {
    render(
      <>
        <Receipt receipt={{ label: "PreLoved", path: "a.py", url: "https://github.com/a/b" }} />
        <Receipt receipt={{ label: "Balmoral Running", path: "a.py", url: null }} />
      </>,
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(
      screen.getByText("Balmoral Running · private repo · walkthrough on request"),
    ).toBeVisible();
  });
});

describe("projectBadges", () => {
  const repo = { url: null, public: false, paused: false };

  it("marks private code, but not a repository that is being cleaned up", () => {
    const project = { types: ["client" as const], status: "complete" as const };
    expect(projectBadges({ ...project, repo })).toEqual(["client", "private"]);
    expect(projectBadges({ ...project, repo: { ...repo, paused: true } })).toEqual(["client"]);
  });

  it("marks work in progress", () => {
    const project = { types: ["major" as const], status: "in_progress" as const };
    const open = { url: "https://github.com/a/b", public: true, paused: false };
    expect(projectBadges({ ...project, repo: open })).toEqual(["major", "in_progress"]);
  });
});

describe("Button", () => {
  it("ignores clicks while it is loading", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Send</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    rerender(
      <Button onClick={onClick} loading>
        Send
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });
});

describe("TextField", () => {
  it("connects the hint and the error to the field", () => {
    render(<TextField id="email" label="Email" hint="Only to reply." error="Enter an email." />);
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input).toHaveAccessibleDescription("Only to reply. Enter an email.");
    expect(input).toBeInvalid();
  });
});

describe("Tooltip", () => {
  it("opens for a mouse and closes on Escape", async () => {
    render(
      <Tooltip content="More detail">
        <button type="button">Thing</button>
      </Tooltip>,
    );
    await userEvent.hover(screen.getByRole("button"));
    expect(screen.getByText("More detail")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByText("More detail")).not.toBeInTheDocument();
  });
});

describe("ToastHost and CopyButton", () => {
  it("announces a message and removes it after four seconds", () => {
    vi.useFakeTimers();
    render(<ToastHost />);
    act(() => showToast("Email copied"));
    expect(screen.getByRole("status")).toHaveTextContent("Email copied");
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    vi.useRealTimers();
  });

  it("copies its text", async () => {
    const user = userEvent.setup();
    render(
      <>
        <CopyButton text="a@b.c" label="Copy email" message="Email copied" />
        <ToastHost />
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Copy email" }));
    expect(await navigator.clipboard.readText()).toBe("a@b.c");
    expect(screen.getByRole("status")).toHaveTextContent("Email copied");
  });
});

describe("Dialog", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.open = true;
    });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
      this.open = false;
    });
  });

  it("asks to close on Escape and returns focus to the opener", () => {
    const onClose = vi.fn();
    const page = (open: boolean) => (
      <>
        <button type="button">Opener</button>
        <Dialog open={open} onClose={onClose} label="Menu">
          <button type="button">Inside</button>
        </Dialog>
      </>
    );
    const { rerender } = render(page(false));
    const opener = screen.getByRole("button", { name: "Opener" });
    opener.focus();
    rerender(page(true));
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    screen.getByRole("button", { name: "Inside" }).focus();
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(onClose).toHaveBeenCalledOnce();
    rerender(page(false));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });
});

describe("ThemeToggle", () => {
  it.each([
    ["dark", "light"],
    ["light", "dark"],
  ])("switches from %s to %s", async (from, to) => {
    resolvedTheme = from;
    render(<ThemeToggle />);
    await userEvent.click(
      screen.getByRole("button", { name: "Switch between dark and light theme" }),
    );
    expect(setTheme).toHaveBeenLastCalledWith(to);
  });
});

describe("CodeTabs", () => {
  const items = ["one.py", "two.py", "three.py"].map((tab) => ({
    id: tab,
    tab,
    language: "Python",
    text: tab,
    content: <p>{tab} code</p>,
  }));
  const selected = () => screen.getByRole("tab", { selected: true }).textContent;
  const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  beforeEach(() => {
    vi.useFakeTimers();
    return () => vi.useRealTimers();
  });

  it("moves on every seven seconds and wraps around", () => {
    render(<CodeTabs items={items} rotate />);
    expect(selected()).toBe("one.py");
    wait(7000);
    expect(selected()).toBe("two.py");
    wait(14000);
    expect(selected()).toBe("one.py");
  });

  it("waits while the pointer is inside", () => {
    const { container } = render(<CodeTabs items={items} rotate />);
    const box = container.firstElementChild as Element;
    fireEvent.pointerEnter(box);
    wait(20000);
    expect(selected()).toBe("one.py");
    fireEvent.pointerLeave(box);
    wait(7000);
    expect(selected()).toBe("two.py");
  });

  it("stops for good after a choice", () => {
    render(<CodeTabs items={items} rotate />);
    fireEvent.click(screen.getByRole("tab", { name: "three.py" }));
    wait(30000);
    expect(selected()).toBe("three.py");
  });

  it("never rotates under reduced motion", () => {
    matchingQueries.add("prefers-reduced-motion: reduce");
    render(<CodeTabs items={items} rotate />);
    wait(30000);
    expect(selected()).toBe("one.py");
    expect(screen.queryByRole("button", { name: /rotating/ })).not.toBeInTheDocument();
  });

  it("moves between tabs with the arrow keys", () => {
    render(<CodeTabs items={items} rotate={false} />);
    const list = screen.getByRole("tablist");
    fireEvent.keyDown(list, { key: "ArrowLeft" });
    expect(selected()).toBe("three.py");
    fireEvent.keyDown(list, { key: "Home" });
    expect(selected()).toBe("one.py");
    fireEvent.keyDown(list, { key: "End" });
    expect(screen.getByRole("tab", { name: "three.py" })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("three.py code");
  });
});
