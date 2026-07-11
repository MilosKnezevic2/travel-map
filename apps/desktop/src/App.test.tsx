import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { beforeEach, describe, expect, test } from "vitest";
import App from "./App";
import { i18n } from "./i18n";
import de from "./i18n/locales/de.json";
import en from "./i18n/locales/en.json";
import srLatn from "./i18n/locales/sr-Latn.json";
import { initializeTheme } from "./theme/useTheme";

interface TranslationTree {
  [key: string]: string | TranslationTree;
}

function collectTranslationKeys(tree: TranslationTree, prefix = ""): string[] {
  return Object.entries(tree)
    .flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      return typeof value === "string" ? [path] : collectTranslationKeys(value, path);
    })
    .sort();
}

describe("Travel Map foundation shell", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  test("renders the primary navigation and empty globe without fabricated places", () => {
    render(<App />);

    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Globe" })).toBeInTheDocument();
    expect(screen.getByText("No places on your globe yet")).toBeInTheDocument();
    const visitedStat = screen.getByText("Visited").closest("div");
    const plannedStat = screen.getByText("Planned").closest("div");
    const wishlistStat = screen.getByText("Want to visit").closest("div");

    expect(visitedStat).not.toBeNull();
    expect(plannedStat).not.toBeNull();
    expect(wishlistStat).not.toBeNull();
    expect(within(visitedStat as HTMLElement).getByText("0")).toBeInTheDocument();
    expect(within(plannedStat as HTMLElement).getByText("0")).toBeInTheDocument();
    expect(within(wishlistStat as HTMLElement).getByText("0")).toBeInTheDocument();
  });

  test("moves focus to the workspace when primary navigation changes", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Trips" }));

    expect(screen.getByRole("heading", { level: 1, name: "Trips" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toHaveFocus();
    expect(screen.getByRole("button", { name: "Trips" })).toHaveAttribute("aria-current", "page");
  });

  test("switches locale and updates the document language", async () => {
    const user = userEvent.setup();
    render(<App />);

    const localeSelect = screen.getByRole("combobox", { name: "Language" });
    await user.selectOptions(localeSelect, "de");

    expect(screen.getByRole("heading", { level: 1, name: "Globus" })).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("lang", "de");
    expect(window.localStorage.getItem("travel-map-locale")).toBe("de");

    await user.selectOptions(screen.getByRole("combobox", { name: "Sprache" }), "sr-Latn");
    expect(screen.getByText("Posećeno")).toBeInTheDocument();
    expect(document.documentElement).toHaveAttribute("lang", "sr-Latn");
  });

  test("persists the selected color theme", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Switch to dark theme" }));

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(window.localStorage.getItem("travel-map-theme")).toBe("dark");
    expect(screen.getByRole("button", { name: "Switch to light theme" })).toBeInTheDocument();
  });

  test("applies a persisted theme before the React shell mounts", () => {
    window.localStorage.setItem("travel-map-theme", "dark");

    expect(initializeTheme()).toBe("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  test("opens a searchable textual alternative to the globe", async () => {
    const user = userEvent.setup();
    render(<App />);

    const listTrigger = screen.getByRole("button", { name: "Show places" });
    await user.click(listTrigger);
    const searchInput = screen.getByRole("searchbox", { name: "Search places" });
    expect(searchInput).toHaveFocus();
    await user.type(searchInput, "Vienna");

    expect(screen.getByText("No matching places")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close places list" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Close places list" })).not.toBeInTheDocument();
    expect(listTrigger).toHaveFocus();
  });

  test("has no detectable structural accessibility violations", async () => {
    const { container } = render(<App />);

    const results = await axe.run(container, {
      rules: {
        // JSDOM cannot compute real rendered colors; contrast is covered by browser-level QA.
        "color-contrast": { enabled: false },
      },
    });

    expect(results.violations).toEqual([]);
  });

  test("keeps translation keys aligned across all supported locales", () => {
    const englishKeys = collectTranslationKeys(en as TranslationTree);

    expect(collectTranslationKeys(de as TranslationTree)).toEqual(englishKeys);
    expect(collectTranslationKeys(srLatn as TranslationTree)).toEqual(englishKeys);
  });
});
