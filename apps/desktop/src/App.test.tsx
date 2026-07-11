import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { beforeEach, describe, expect, test, vi } from "vitest";
import App from "./App";
import { i18n } from "./i18n";
import de from "./i18n/locales/de.json";
import en from "./i18n/locales/en.json";
import srLatn from "./i18n/locales/sr-Latn.json";
import { initializeTheme } from "./theme/useTheme";

vi.mock("./features/globe/TravelGlobe", () => ({
  default: ({ onPlaceSelect }: { onPlaceSelect: (placeId: string) => void }) => (
    <div data-testid="travel-globe">
      <button type="button" onClick={() => onPlaceSelect("sample-vienna")}>
        Select sample Vienna
      </button>
    </div>
  ),
}));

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

describe("Travel Map app shell", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
  });

  test("renders the globe workspace with clearly labelled sample places", async () => {
    render(<App />);

    expect(screen.getByRole("navigation", { name: "Primary navigation" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Globe" })).toBeInTheDocument();
    expect(await screen.findByTestId("travel-globe")).toBeInTheDocument();
    expect(
      screen.getByText("These sample places are not part of your travel history."),
    ).toBeInTheDocument();
    expect(screen.getByText("Visited")).toBeInTheDocument();
    expect(screen.getByText("Planned")).toBeInTheDocument();
    expect(screen.getByText("Want to visit")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hide samples" })).toBeInTheDocument();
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
    expect(screen.getByText("3 places")).toBeInTheDocument();

    await user.type(searchInput, "Vienna");
    expect(screen.getByText("Vienna")).toBeInTheDocument();
    expect(screen.getByText("1 place")).toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, "Atlantis");
    expect(screen.getByText("No matching places")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close places list" })).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "Close places list" })).not.toBeInTheDocument();
    expect(listTrigger).toHaveFocus();
  });

  test("opens localized sample details when a map pin is selected", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole("button", { name: "Select sample Vienna" }));

    expect(screen.getByRole("heading", { level: 2, name: "Vienna" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Sample Vienna weekend" }),
    ).toBeInTheDocument();
    expect(screen.getByText("3 days")).toBeInTheDocument();
    expect(screen.getAllByText("Sample").length).toBeGreaterThan(1);
  });

  test("has no detectable structural accessibility violations", async () => {
    const { container } = render(<App />);
    await screen.findByTestId("travel-globe");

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
