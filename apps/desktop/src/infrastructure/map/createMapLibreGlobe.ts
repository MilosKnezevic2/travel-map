import maplibregl, {
  type Marker,
  type StyleSpecification,
} from "maplibre-gl/dist/maplibre-gl-csp.js";
import workerUrl from "maplibre-gl/dist/maplibre-gl-csp-worker.js?url&no-inline";
import "maplibre-gl/dist/maplibre-gl.css";
import type { PlaceStatus } from "@/features/globe/samplePlaces";

maplibregl.setWorkerUrl(workerUrl);

export type BaseMapStatus = "error" | "loading" | "offline" | "online";
export type MapProjectionMode = "globe" | "mercator";
export type MapTheme = "dark" | "light";

export type GlobePlaceMarker = {
  accessibleLabel: string;
  coordinates: readonly [longitude: number, latitude: number];
  id: string;
  status: PlaceStatus;
};

export type MapLibreGlobeLabels = {
  canvas: string;
};

export type CreateMapLibreGlobeOptions = {
  container: HTMLElement;
  labels: MapLibreGlobeLabels;
  onPlaceSelect: (placeId: string) => void;
  onStatusChange: (status: BaseMapStatus) => void;
  places: readonly GlobePlaceMarker[];
  projection: MapProjectionMode;
  reduceMotion: boolean;
  selectedPlaceId: string | null;
  theme: MapTheme;
};

export type MapLibreGlobeController = {
  destroy: () => void;
  resetView: () => void;
  retryOnline: () => void;
  setLabels: (labels: MapLibreGlobeLabels) => void;
  setPlaces: (places: readonly GlobePlaceMarker[]) => void;
  setProjection: (projection: MapProjectionMode) => void;
  setReduceMotion: (reduceMotion: boolean) => void;
  setSelectedPlace: (placeId: string | null) => void;
  setTheme: (theme: MapTheme) => void;
  zoomIn: () => void;
  zoomOut: () => void;
};

const initialCenter: [longitude: number, latitude: number] = [13.9, 47.9];
const offlineCountriesUrl = "/data/natural-earth-110m-countries.geojson";
const onlineStyles: Record<MapTheme, string> = {
  dark: "https://tiles.openfreemap.org/styles/dark",
  light: "https://tiles.openfreemap.org/styles/liberty",
};

function getOverviewZoom(container: HTMLElement) {
  const width = container.clientWidth;
  if (width > 0 && width <= 480) {
    return 0.4;
  }
  if (width > 0 && width <= 860) {
    return 0.8;
  }
  return 1.2;
}

function createOfflineStyle(theme: MapTheme, projection: MapProjectionMode): StyleSpecification {
  const dark = theme === "dark";

  return {
    version: 8,
    projection: { type: projection },
    sources: {
      countries: {
        type: "geojson",
        data: offlineCountriesUrl,
        attribution: "Natural Earth (public domain)",
      },
    },
    layers: [
      {
        id: "ocean",
        type: "background",
        paint: {
          "background-color": dark ? "#071416" : "#BFDDE0",
        },
      },
      {
        id: "countries",
        type: "fill",
        source: "countries",
        paint: {
          "fill-color": dark ? "#173038" : "#E8E5D8",
          "fill-outline-color": dark ? "#54737A" : "#819593",
        },
      },
      {
        id: "country-borders",
        type: "line",
        source: "countries",
        paint: {
          "line-color": dark ? "#54737A" : "#758B88",
          "line-opacity": 0.82,
          "line-width": 0.75,
        },
      },
    ],
    sky: {
      "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 6, 0],
    },
  };
}

function createMarkerElement(place: GlobePlaceMarker, onSelect: (placeId: string) => void) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "travel-marker";
  button.dataset.placeId = place.id;
  button.dataset.status = place.status;
  button.setAttribute("aria-label", place.accessibleLabel);
  button.title = place.accessibleLabel;

  const pin = document.createElement("span");
  pin.className = "travel-marker__pin";
  pin.setAttribute("aria-hidden", "true");

  const symbol = document.createElement("span");
  symbol.className = "travel-marker__symbol";
  pin.appendChild(symbol);
  button.appendChild(pin);
  button.addEventListener("click", () => onSelect(place.id));

  return button;
}

export function createMapLibreGlobe(options: CreateMapLibreGlobeOptions): MapLibreGlobeController {
  let currentLabels = options.labels;
  let currentPlaces = options.places;
  let currentProjection = options.projection;
  let currentTheme = options.theme;
  let reduceMotion = options.reduceMotion;
  let selectedPlaceId = options.selectedPlaceId;
  let baseMap: "offline" | "online" = window.navigator.onLine ? "online" : "offline";
  let currentMapReady = false;
  let currentStyleLoaded = false;
  let destroyed = false;
  let fallbackTimer: number | undefined;
  const markers = new Map<string, { marker: Marker; element: HTMLButtonElement }>();
  const subscriptions: Array<{ unsubscribe: () => void }> = [];

  options.onStatusChange("loading");

  const map = new maplibregl.Map({
    attributionControl: false,
    canvasContextAttributes: { antialias: true },
    center: initialCenter,
    container: options.container,
    fadeDuration: reduceMotion ? 0 : 300,
    maxZoom: 16,
    minZoom: 0,
    style:
      baseMap === "online"
        ? onlineStyles[currentTheme]
        : createOfflineStyle(currentTheme, currentProjection),
    zoom: getOverviewZoom(options.container),
  });

  map.addControl(new maplibregl.AttributionControl({ compact: false }), "bottom-right");
  map.addControl(new maplibregl.ScaleControl({ maxWidth: 96, unit: "metric" }), "bottom-left");

  function updateCanvasLabel() {
    map.getCanvas().setAttribute("aria-label", currentLabels.canvas);
  }

  function updateSelectedMarker() {
    for (const [placeId, entry] of markers) {
      entry.element.classList.toggle("travel-marker--selected", placeId === selectedPlaceId);
    }
  }

  function rebuildMarkers() {
    for (const entry of markers.values()) {
      entry.marker.remove();
    }
    markers.clear();

    for (const place of currentPlaces) {
      const element = createMarkerElement(place, options.onPlaceSelect);
      const marker = new maplibregl.Marker({ anchor: "bottom", element })
        .setLngLat({ lng: place.coordinates[0], lat: place.coordinates[1] })
        .addTo(map);
      markers.set(place.id, { element, marker });
    }

    updateSelectedMarker();
  }

  function applyProjection() {
    if (!currentStyleLoaded) {
      return;
    }

    map.setProjection({ type: currentProjection });
    map.setSky({
      "atmosphere-blend": ["interpolate", ["linear"], ["zoom"], 0, 1, 6, 0],
    });
  }

  function startFallbackTimer() {
    if (fallbackTimer !== undefined) {
      window.clearTimeout(fallbackTimer);
    }

    if (baseMap !== "online") {
      return;
    }

    fallbackTimer = window.setTimeout(() => {
      if (!currentMapReady && !destroyed) {
        activateOfflineMap();
      }
    }, 8_000);
  }

  function loadCurrentStyle() {
    currentMapReady = false;
    currentStyleLoaded = false;
    options.onStatusChange("loading");
    map.setStyle(
      baseMap === "online"
        ? onlineStyles[currentTheme]
        : createOfflineStyle(currentTheme, currentProjection),
    );
    startFallbackTimer();
  }

  function activateOfflineMap() {
    if (baseMap === "offline" && currentMapReady) {
      return;
    }

    baseMap = "offline";
    loadCurrentStyle();
  }

  function retryOnline() {
    if (!window.navigator.onLine) {
      activateOfflineMap();
      return;
    }

    baseMap = "online";
    loadCurrentStyle();
  }

  subscriptions.push(
    map.on("style.load", () => {
      if (destroyed) {
        return;
      }

      currentStyleLoaded = true;
      applyProjection();
      updateCanvasLabel();
    }),
  );

  subscriptions.push(
    map.on("idle", () => {
      if (destroyed || !currentStyleLoaded || currentMapReady) {
        return;
      }

      currentMapReady = true;
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
      options.onStatusChange(baseMap);
    }),
  );

  subscriptions.push(
    map.on("error", () => {
      if (destroyed || currentMapReady) {
        return;
      }

      if (baseMap === "online") {
        activateOfflineMap();
      } else {
        options.onStatusChange("error");
      }
    }),
  );

  const resizeObserver = new ResizeObserver(() => map.resize());
  resizeObserver.observe(options.container);

  const handleOffline = () => activateOfflineMap();
  const handleOnline = () => retryOnline();
  window.addEventListener("offline", handleOffline);
  window.addEventListener("online", handleOnline);

  updateCanvasLabel();
  rebuildMarkers();
  startFallbackTimer();

  return {
    destroy: () => {
      destroyed = true;
      if (fallbackTimer !== undefined) {
        window.clearTimeout(fallbackTimer);
      }
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      resizeObserver.disconnect();
      for (const subscription of subscriptions) {
        subscription.unsubscribe();
      }
      for (const entry of markers.values()) {
        entry.marker.remove();
      }
      markers.clear();
      map.remove();
    },
    resetView: () => {
      map.easeTo({
        bearing: 0,
        center: initialCenter,
        duration: reduceMotion ? 0 : 700,
        pitch: 0,
        zoom: getOverviewZoom(options.container),
      });
    },
    retryOnline,
    setLabels: (labels) => {
      currentLabels = labels;
      updateCanvasLabel();
    },
    setPlaces: (places) => {
      currentPlaces = places;
      rebuildMarkers();
    },
    setProjection: (projection) => {
      currentProjection = projection;
      applyProjection();
    },
    setReduceMotion: (nextReduceMotion) => {
      reduceMotion = nextReduceMotion;
    },
    setSelectedPlace: (placeId) => {
      selectedPlaceId = placeId;
      updateSelectedMarker();

      const place = currentPlaces.find((candidate) => candidate.id === placeId);
      if (place) {
        map.easeTo({
          center: { lng: place.coordinates[0], lat: place.coordinates[1] },
          duration: reduceMotion ? 0 : 850,
          zoom: Math.max(map.getZoom(), 6.4),
        });
      }
    },
    setTheme: (theme) => {
      if (theme === currentTheme) {
        return;
      }
      currentTheme = theme;
      loadCurrentStyle();
    },
    zoomIn: () => map.zoomIn({ duration: reduceMotion ? 0 : 250 }),
    zoomOut: () => map.zoomOut({ duration: reduceMotion ? 0 : 250 }),
  };
}
