import { Globe2, Map as MapIcon, Minus, Plus, RotateCcw, WifiOff } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  type BaseMapStatus,
  createMapLibreGlobe,
  type GlobePlaceMarker,
  type MapLibreGlobeController,
  type MapProjectionMode,
} from "@/infrastructure/map/createMapLibreGlobe";
import type { Theme } from "@/theme/useTheme";
import type { SamplePlace } from "./samplePlaces";
import "./TravelGlobe.css";

type TravelGlobeProps = {
  onPlaceSelect: (placeId: string) => void;
  onProjectionChange: (projection: MapProjectionMode) => void;
  places: readonly SamplePlace[];
  projection: MapProjectionMode;
  selectedPlaceId: string | null;
  theme: Theme;
};

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mediaQuery) {
      return;
    }

    const updatePreference = () => setReducedMotion(mediaQuery.matches);
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  return reducedMotion;
}

export default function TravelGlobe({
  onPlaceSelect,
  onProjectionChange,
  places,
  projection,
  selectedPlaceId,
  theme,
}: TravelGlobeProps) {
  const { i18n, t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<MapLibreGlobeController | null>(null);
  const onPlaceSelectRef = useRef(onPlaceSelect);
  const [status, setStatus] = useState<BaseMapStatus>("loading");
  const reducedMotion = useReducedMotion();

  onPlaceSelectRef.current = onPlaceSelect;

  const mapPlaces = useMemo<readonly GlobePlaceMarker[]>(
    () =>
      places.map((place) => ({
        accessibleLabel: t("sample.markerLabel", {
          name: t(place.nameKey),
          status: t(`status.${place.status}`),
        }),
        coordinates: place.coordinates,
        id: place.id,
        status: place.status,
      })),
    [places, t],
  );

  const labels = useMemo(
    () => ({
      canvas: t("map.canvasLabel"),
    }),
    [t],
  );

  const initialOptionsRef = useRef({
    labels,
    onPlaceSelect: (placeId: string) => onPlaceSelectRef.current(placeId),
    onStatusChange: setStatus,
    places: mapPlaces,
    projection,
    reduceMotion: reducedMotion,
    selectedPlaceId,
    theme,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    try {
      controllerRef.current = createMapLibreGlobe({
        container,
        ...initialOptionsRef.current,
      });
    } catch {
      setStatus("error");
    }

    return () => {
      controllerRef.current?.destroy();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setLabels(labels);
    controllerRef.current?.setPlaces(mapPlaces);
  }, [i18n.resolvedLanguage, labels, mapPlaces]);

  useEffect(() => {
    controllerRef.current?.setSelectedPlace(selectedPlaceId);
  }, [selectedPlaceId]);

  useEffect(() => {
    controllerRef.current?.setProjection(projection);
  }, [projection]);

  useEffect(() => {
    controllerRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    controllerRef.current?.setReduceMotion(reducedMotion);
  }, [reducedMotion]);

  const projectionActionLabel =
    projection === "globe" ? t("map.controls.switchToMap") : t("map.controls.switchToGlobe");

  return (
    <div className="travel-globe" data-map-status={status}>
      <div className="travel-globe__canvas" ref={containerRef} />

      <fieldset className="travel-globe__controls">
        <legend className="visually-hidden">{t("map.controls.label")}</legend>
        <button
          type="button"
          className="map-control-button"
          aria-label={t("map.controls.zoomIn")}
          onClick={() => controllerRef.current?.zoomIn()}
        >
          <Plus aria-hidden={true} size={20} />
        </button>
        <button
          type="button"
          className="map-control-button"
          aria-label={t("map.controls.zoomOut")}
          onClick={() => controllerRef.current?.zoomOut()}
        >
          <Minus aria-hidden={true} size={20} />
        </button>
        <button
          type="button"
          className="map-control-button"
          aria-label={t("map.controls.resetView")}
          onClick={() => controllerRef.current?.resetView()}
        >
          <RotateCcw aria-hidden={true} size={19} />
        </button>
        <button
          type="button"
          className="map-control-button map-control-button--projection"
          aria-label={projectionActionLabel}
          aria-pressed={projection === "globe"}
          onClick={() => onProjectionChange(projection === "globe" ? "mercator" : "globe")}
        >
          {projection === "globe" ? (
            <MapIcon aria-hidden={true} size={19} />
          ) : (
            <Globe2 aria-hidden={true} size={19} />
          )}
        </button>
      </fieldset>

      <p className="travel-globe__instructions">{t("map.instructions")}</p>

      {status === "loading" ? (
        <div className="map-state map-state--loading" role="status" aria-live="polite">
          <span className="map-state__spinner" aria-hidden={true} />
          <span>{t("map.loading")}</span>
        </div>
      ) : null}

      {status === "offline" ? (
        <div className="map-status-badge" role="status">
          <WifiOff aria-hidden={true} size={16} />
          <span>{t("map.offline")}</span>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="map-state map-state--error" role="alert">
          <Globe2 aria-hidden={true} size={30} />
          <strong>{t("map.errorTitle")}</strong>
          <p>{t("map.errorBody")}</p>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => {
              if (controllerRef.current) {
                controllerRef.current.retryOnline();
              } else {
                window.location.reload();
              }
            }}
          >
            {t("map.retry")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
