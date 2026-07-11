import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

const mapRuntime = vi.hoisted(() => {
  type Handler = () => void;
  type MarkerEntry = {
    element: HTMLButtonElement;
    marker: {
      addTo: ReturnType<typeof vi.fn>;
      remove: ReturnType<typeof vi.fn>;
      setLngLat: ReturnType<typeof vi.fn>;
    };
  };

  const canvas = document.createElement("canvas");
  const handlers = new Map<string, Handler>();
  const markerEntries: MarkerEntry[] = [];
  const subscriptions: Array<{ unsubscribe: ReturnType<typeof vi.fn> }> = [];
  const workerUrls: string[] = [];

  const map = {
    addControl: vi.fn(),
    easeTo: vi.fn(),
    getCanvas: vi.fn(() => canvas),
    getZoom: vi.fn(() => 4.1),
    on: vi.fn((event: string, handler: Handler) => {
      handlers.set(event, handler);
      const subscription = { unsubscribe: vi.fn() };
      subscriptions.push(subscription);
      return subscription;
    }),
    remove: vi.fn(),
    resize: vi.fn(),
    setProjection: vi.fn(),
    setSky: vi.fn(),
    setStyle: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
  };

  const runtime = {
    AttributionControl: vi.fn(function AttributionControl() {}),
    Map: vi.fn(function MapLibreMock() {
      return map;
    }),
    Marker: vi.fn(function Marker(options: { element: HTMLButtonElement }) {
      const marker = {
        addTo: vi.fn(),
        remove: vi.fn(),
        setLngLat: vi.fn(),
      };
      marker.addTo.mockReturnValue(marker);
      marker.setLngLat.mockReturnValue(marker);
      markerEntries.push({ element: options.element, marker });
      return marker;
    }),
    ScaleControl: vi.fn(function ScaleControl() {}),
    setWorkerUrl: vi.fn((url: string) => workerUrls.push(url)),
  };

  return {
    canvas,
    handlers,
    map,
    markerEntries,
    reset() {
      handlers.clear();
      markerEntries.length = 0;
      subscriptions.length = 0;
      canvas.removeAttribute("aria-label");
      for (const method of Object.values(map)) {
        if (typeof method === "function" && "mockClear" in method) {
          method.mockClear();
        }
      }
      runtime.Map.mockClear();
      runtime.Marker.mockClear();
      runtime.AttributionControl.mockClear();
      runtime.ScaleControl.mockClear();
    },
    runtime,
    subscriptions,
    workerUrls,
  };
});

vi.mock("maplibre-gl/dist/maplibre-gl-csp.js", () => ({
  default: mapRuntime.runtime,
}));

vi.mock("maplibre-gl/dist/maplibre-gl-csp-worker.js?url&no-inline", () => ({
  default: "/assets/maplibre-csp-worker.js",
}));

vi.mock("maplibre-gl/dist/maplibre-gl.css", () => ({}));

describe("createMapLibreGlobe", () => {
  const resizeObserver = {
    disconnect: vi.fn(),
    observe: vi.fn(),
  };

  beforeEach(() => {
    vi.resetModules();
    mapRuntime.reset();
    resizeObserver.disconnect.mockClear();
    resizeObserver.observe.mockClear();
    vi.stubGlobal(
      "ResizeObserver",
      vi.fn(function ResizeObserver() {
        return resizeObserver;
      }),
    );
    Object.defineProperty(window.navigator, "onLine", {
      configurable: true,
      value: false,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    Object.defineProperty(window.navigator, "onLine", {
      configurable: true,
      value: true,
    });
  });

  test("creates an offline globe with accessible markers and releases every resource", async () => {
    const { createMapLibreGlobe } = await import("./createMapLibreGlobe");
    const container = document.createElement("div");
    const onPlaceSelect = vi.fn();
    const onStatusChange = vi.fn();
    const places = [
      {
        accessibleLabel: "Vienna, Visited, sample place",
        coordinates: [16.3738, 48.2082] as const,
        id: "sample-vienna",
        status: "visited" as const,
      },
      {
        accessibleLabel: "Schafberg, Planned, sample place",
        coordinates: [13.4344, 47.7761] as const,
        id: "sample-schafberg",
        status: "planned" as const,
      },
    ];

    const controller = createMapLibreGlobe({
      container,
      labels: { canvas: "Interactive travel map" },
      onPlaceSelect,
      onStatusChange,
      places,
      projection: "globe",
      reduceMotion: true,
      selectedPlaceId: null,
      theme: "light",
    });

    expect(mapRuntime.workerUrls).toContain("/assets/maplibre-csp-worker.js");
    expect(mapRuntime.runtime.Map).toHaveBeenCalledWith(
      expect.objectContaining({
        container,
        fadeDuration: 0,
        style: expect.objectContaining({ projection: { type: "globe" } }),
      }),
    );
    expect(onStatusChange).toHaveBeenCalledWith("loading");
    expect(mapRuntime.markerEntries).toHaveLength(2);
    expect(mapRuntime.markerEntries[0]?.element).toHaveAttribute(
      "aria-label",
      "Vienna, Visited, sample place",
    );

    mapRuntime.markerEntries[0]?.element.click();
    expect(onPlaceSelect).toHaveBeenCalledWith("sample-vienna");

    mapRuntime.handlers.get("style.load")?.();
    mapRuntime.handlers.get("idle")?.();
    expect(onStatusChange).toHaveBeenLastCalledWith("offline");
    expect(mapRuntime.map.setProjection).toHaveBeenCalledWith({ type: "globe" });
    expect(mapRuntime.canvas).toHaveAttribute("aria-label", "Interactive travel map");

    controller.setSelectedPlace("sample-vienna");
    expect(mapRuntime.markerEntries[0]?.element).toHaveClass("travel-marker--selected");
    expect(mapRuntime.map.easeTo).toHaveBeenCalledWith(
      expect.objectContaining({ center: { lat: 48.2082, lng: 16.3738 }, duration: 0 }),
    );

    controller.setProjection("mercator");
    expect(mapRuntime.map.setProjection).toHaveBeenLastCalledWith({ type: "mercator" });

    controller.destroy();
    expect(resizeObserver.disconnect).toHaveBeenCalledTimes(1);
    expect(
      mapRuntime.subscriptions.every(({ unsubscribe }) => unsubscribe.mock.calls.length === 1),
    ).toBe(true);
    expect(
      mapRuntime.markerEntries.every(({ marker }) => marker.remove.mock.calls.length === 1),
    ).toBe(true);
    expect(mapRuntime.map.remove).toHaveBeenCalledTimes(1);
  });

  test("falls back from an unavailable online style and can retry it", async () => {
    Object.defineProperty(window.navigator, "onLine", {
      configurable: true,
      value: true,
    });
    const { createMapLibreGlobe } = await import("./createMapLibreGlobe");
    const onStatusChange = vi.fn();
    const controller = createMapLibreGlobe({
      container: document.createElement("div"),
      labels: { canvas: "Interactive travel map" },
      onPlaceSelect: vi.fn(),
      onStatusChange,
      places: [],
      projection: "globe",
      reduceMotion: false,
      selectedPlaceId: null,
      theme: "dark",
    });

    expect(mapRuntime.runtime.Map).toHaveBeenCalledWith(
      expect.objectContaining({ style: "https://tiles.openfreemap.org/styles/dark" }),
    );
    mapRuntime.handlers.get("error")?.();
    expect(mapRuntime.map.setStyle).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sources: expect.objectContaining({ countries: expect.anything() }),
      }),
    );

    mapRuntime.handlers.get("style.load")?.();
    mapRuntime.handlers.get("idle")?.();
    expect(onStatusChange).toHaveBeenLastCalledWith("offline");

    controller.retryOnline();
    expect(mapRuntime.map.setStyle).toHaveBeenLastCalledWith(
      "https://tiles.openfreemap.org/styles/dark",
    );
    controller.destroy();
  });
});
