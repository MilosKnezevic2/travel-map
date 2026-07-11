import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { i18n } from "@/i18n";
import { samplePlaces } from "./samplePlaces";

const mapAdapter = vi.hoisted(() => {
  const controller = {
    destroy: vi.fn(),
    resetView: vi.fn(),
    retryOnline: vi.fn(),
    setLabels: vi.fn(),
    setPlaces: vi.fn(),
    setProjection: vi.fn(),
    setReduceMotion: vi.fn(),
    setSelectedPlace: vi.fn(),
    setTheme: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
  };

  return {
    controller,
    create: vi.fn((_options: unknown) => controller),
  };
});

vi.mock("@/infrastructure/map/createMapLibreGlobe", () => ({
  createMapLibreGlobe: mapAdapter.create,
}));

import TravelGlobe from "./TravelGlobe";

type CapturedCreationOptions = {
  labels: { canvas: string };
  onPlaceSelect: (placeId: string) => void;
  places: ReadonlyArray<{
    accessibleLabel: string;
    id: string;
  }>;
};

describe("TravelGlobe", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
    mapAdapter.create.mockImplementation((_options: unknown) => mapAdapter.controller);
  });

  test("initializes the map adapter with localized markers and disposes it", async () => {
    const user = userEvent.setup();
    const onPlaceSelect = vi.fn();
    const onProjectionChange = vi.fn();
    const { unmount } = render(
      <TravelGlobe
        onPlaceSelect={onPlaceSelect}
        onProjectionChange={onProjectionChange}
        places={samplePlaces}
        projection="globe"
        selectedPlaceId={null}
        theme="light"
      />,
    );

    expect(mapAdapter.create).toHaveBeenCalledTimes(1);
    const creationOptions = mapAdapter.create.mock.calls[0]?.[0] as CapturedCreationOptions;
    expect(creationOptions.labels.canvas).toBe("Interactive travel map");
    expect(creationOptions.places).toHaveLength(3);
    expect(creationOptions.places[0]).toMatchObject({
      accessibleLabel: "Vienna, Visited, sample place",
      id: "sample-vienna",
    });

    creationOptions.onPlaceSelect("sample-vienna");
    expect(onPlaceSelect).toHaveBeenCalledWith("sample-vienna");

    await user.click(screen.getByRole("button", { name: "Zoom in" }));
    expect(mapAdapter.controller.zoomIn).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Switch to flat map view" }));
    expect(onProjectionChange).toHaveBeenCalledWith("mercator");

    unmount();
    expect(mapAdapter.controller.destroy).toHaveBeenCalledTimes(1);
  });

  test("forwards changed view state without recreating the MapLibre instance", () => {
    const { rerender } = render(
      <TravelGlobe
        onPlaceSelect={vi.fn()}
        onProjectionChange={vi.fn()}
        places={samplePlaces}
        projection="globe"
        selectedPlaceId={null}
        theme="light"
      />,
    );

    mapAdapter.controller.setPlaces.mockClear();
    mapAdapter.controller.setProjection.mockClear();
    mapAdapter.controller.setSelectedPlace.mockClear();
    mapAdapter.controller.setTheme.mockClear();

    rerender(
      <TravelGlobe
        onPlaceSelect={vi.fn()}
        onProjectionChange={vi.fn()}
        places={samplePlaces.slice(0, 1)}
        projection="mercator"
        selectedPlaceId="sample-vienna"
        theme="dark"
      />,
    );

    expect(mapAdapter.create).toHaveBeenCalledTimes(1);
    expect(mapAdapter.controller.setPlaces).toHaveBeenCalledWith(
      expect.arrayContaining([expect.objectContaining({ id: "sample-vienna" })]),
    );
    expect(mapAdapter.controller.setProjection).toHaveBeenCalledWith("mercator");
    expect(mapAdapter.controller.setSelectedPlace).toHaveBeenCalledWith("sample-vienna");
    expect(mapAdapter.controller.setTheme).toHaveBeenCalledWith("dark");
  });

  test("shows a safe localized error when map initialization fails", () => {
    mapAdapter.create.mockImplementationOnce(() => {
      throw new Error("synthetic MapLibre failure");
    });

    render(
      <TravelGlobe
        onPlaceSelect={vi.fn()}
        onProjectionChange={vi.fn()}
        places={samplePlaces}
        projection="globe"
        selectedPlaceId={null}
        theme="light"
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Map unavailable");
    expect(screen.getByRole("alert")).not.toHaveTextContent("synthetic MapLibre failure");
  });
});
