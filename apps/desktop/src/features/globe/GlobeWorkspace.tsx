import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  ListFilter,
  MapPinned,
  Maximize2,
  Minimize2,
  Search,
  Star,
  X,
} from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { MapProjectionMode } from "@/infrastructure/map/createMapLibreGlobe";
import type { Theme } from "@/theme/useTheme";
import { MapModuleErrorBoundary } from "./MapModuleErrorBoundary";
import { findSamplePlace, type PlaceStatus, type SamplePlace, samplePlaces } from "./samplePlaces";

const TravelGlobe = lazy(() => import("./TravelGlobe"));

type StatusIndicatorProps = {
  status: PlaceStatus;
};

function StatusIndicator({ status }: StatusIndicatorProps) {
  if (status === "visited") {
    return <CheckCircle2 aria-hidden={true} size={16} />;
  }
  if (status === "planned") {
    return <span className="status-diamond" aria-hidden={true} />;
  }
  return <Star aria-hidden={true} size={16} />;
}

type SamplePlaceDetailsProps = {
  place: SamplePlace;
};

function SamplePlaceDetails({ place }: SamplePlaceDetailsProps) {
  const { t } = useTranslation();

  return (
    <div className="sample-place-detail">
      <div className="sample-place-detail__badges">
        <span className="sample-badge">{t("sample.badge")}</span>
        <span className={`status-chip status-chip--${place.status}`}>
          <StatusIndicator status={place.status} />
          <span>{t(`status.${place.status}`)}</span>
        </span>
      </div>

      <p className="sample-place-detail__note">{t(place.noteKey)}</p>

      <dl className="sample-place-detail__facts">
        <div>
          <dt>{t("sample.typeLabel")}</dt>
          <dd>{t(`placeTypes.${place.type}`)}</dd>
        </div>
        <div>
          <dt>{t("sample.regionLabel")}</dt>
          <dd>{t(place.regionKey)}</dd>
        </div>
        <div>
          <dt>{t("sample.categoryLabel")}</dt>
          <dd>{t(place.categoryKey)}</dd>
        </div>
        <div>
          <dt>{t("sample.durationLabel")}</dt>
          <dd>
            {place.trip
              ? t("sample.duration", { count: place.trip.durationDays })
              : t("sample.notSet")}
          </dd>
        </div>
      </dl>

      {place.trip ? (
        <section className="sample-trip-preview" aria-labelledby={`${place.id}-trip-title`}>
          <p className="eyebrow">{t("sample.tripHeading")}</p>
          <h3 id={`${place.id}-trip-title`}>{t(place.trip.titleKey)}</h3>
          <ul>
            {place.trip.highlightKeys.map((highlightKey) => (
              <li key={highlightKey}>{t(highlightKey)}</li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="sample-trip-empty">{t("sample.noTrip")}</p>
      )}

      <p className="sample-disclaimer">{t("sample.disclaimer")}</p>
    </div>
  );
}

export type GlobeWorkspaceProps = {
  theme: Theme;
};

export function GlobeWorkspace({ theme }: GlobeWorkspaceProps) {
  const { t } = useTranslation();
  const [panelMode, setPanelMode] = useState<"closed" | "detail" | "list">("closed");
  const [projection, setProjection] = useState<MapProjectionMode>("globe");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [showSamples, setShowSamples] = useState(true);
  const [sheetSize, setSheetSize] = useState<"full" | "half">("half");
  const listTriggerRef = useRef<HTMLButtonElement>(null);
  const panelTitleRef = useRef<HTMLHeadingElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const selectedPlace = findSamplePlace(selectedPlaceId);
  const visiblePlaces = showSamples ? samplePlaces : [];
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();

  const filteredPlaces = useMemo(
    () =>
      visiblePlaces.filter((place) => {
        if (!normalizedQuery) {
          return true;
        }

        const searchText = [
          t(place.nameKey),
          t(place.regionKey),
          t(`status.${place.status}`),
          t(`placeTypes.${place.type}`),
        ]
          .join(" ")
          .toLocaleLowerCase();
        return searchText.includes(normalizedQuery);
      }),
    [normalizedQuery, t, visiblePlaces],
  );

  useEffect(() => {
    if (panelMode === "closed") {
      return;
    }

    if (panelMode === "list") {
      searchInputRef.current?.focus();
    } else {
      panelTitleRef.current?.focus();
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") {
        return;
      }

      listTriggerRef.current?.focus();
      setPanelMode("closed");
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [panelMode]);

  function closePanel() {
    listTriggerRef.current?.focus();
    setPanelMode("closed");
  }

  function togglePlaceList() {
    if (panelMode === "list") {
      closePanel();
      return;
    }

    setSheetSize("half");
    setPanelMode("list");
  }

  function selectPlace(placeId: string) {
    setSelectedPlaceId(placeId);
    setSheetSize("half");
    setPanelMode("detail");
  }

  function toggleSamples() {
    setShowSamples((samplesVisible) => {
      if (samplesVisible) {
        setSelectedPlaceId(null);
        setPanelMode("closed");
      }
      return !samplesVisible;
    });
  }

  return (
    <div
      className={`globe-workspace${panelMode !== "closed" ? " globe-workspace--panel-open" : ""}`}
    >
      <section className="globe-stage" aria-labelledby="globe-stage-title">
        <div className="globe-stage__header">
          <div>
            <p className="eyebrow">{t("globe.eyebrow")}</p>
            <h2 id="globe-stage-title">{t("globe.title")}</h2>
          </div>
          <div className="globe-stage__actions">
            <button type="button" className="button button--secondary" onClick={toggleSamples}>
              {showSamples ? (
                <EyeOff aria-hidden={true} size={18} />
              ) : (
                <Eye aria-hidden={true} size={18} />
              )}
              <span>{showSamples ? t("sample.hide") : t("sample.show")}</span>
            </button>
            <button
              type="button"
              className="button button--secondary"
              aria-expanded={panelMode !== "closed"}
              aria-controls="places-panel"
              ref={listTriggerRef}
              onClick={togglePlaceList}
            >
              <ListFilter aria-hidden={true} size={18} />
              <span>{t("globe.actions.showPlaces")}</span>
            </button>
          </div>
        </div>

        <div className="globe-visual-region">
          <MapModuleErrorBoundary
            fallback={
              <div className="map-module-error" role="alert">
                <strong>{t("map.errorTitle")}</strong>
                <p>{t("map.errorBody")}</p>
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={() => window.location.reload()}
                >
                  {t("map.retry")}
                </button>
              </div>
            }
          >
            <Suspense
              fallback={
                <div className="map-module-loading" role="status">
                  <span className="map-module-loading__spinner" aria-hidden={true} />
                  <span>{t("map.loadingModule")}</span>
                </div>
              }
            >
              <TravelGlobe
                places={visiblePlaces}
                projection={projection}
                selectedPlaceId={selectedPlaceId}
                theme={theme}
                onPlaceSelect={selectPlace}
                onProjectionChange={setProjection}
              />
            </Suspense>
          </MapModuleErrorBoundary>
        </div>

        <div className="globe-stage__footer">
          <fieldset className="globe-legend">
            <legend className="visually-hidden">{t("status.legendLabel")}</legend>
            {(["visited", "planned", "wishlist"] as const).map((status) => (
              <div className={`status-chip status-chip--${status}`} key={status}>
                <StatusIndicator status={status} />
                <span>{t(`status.${status}`)}</span>
              </div>
            ))}
          </fieldset>
          {showSamples ? (
            <p className="sample-map-note">
              <span className="sample-badge">{t("sample.badge")}</span>
              <span>{t("sample.disclaimer")}</span>
            </p>
          ) : null}
        </div>
      </section>

      {panelMode !== "closed" ? (
        <aside
          className="place-panel place-panel--list-open"
          id="places-panel"
          aria-labelledby="place-panel-title"
          data-sheet-size={sheetSize}
        >
          <div className="place-panel__header">
            <div className="place-panel__title-group">
              {panelMode === "detail" ? (
                <button
                  type="button"
                  className="icon-button place-panel__back"
                  aria-label={t("placePanel.backToList")}
                  onClick={() => setPanelMode("list")}
                >
                  <ArrowLeft aria-hidden={true} size={20} />
                </button>
              ) : null}
              <div>
                <p className="eyebrow">{t("placePanel.eyebrow")}</p>
                <h2 id="place-panel-title" ref={panelTitleRef} tabIndex={-1}>
                  {panelMode === "detail" && selectedPlace
                    ? t(selectedPlace.nameKey)
                    : t("placePanel.listTitle")}
                </h2>
              </div>
            </div>
            <div className="place-panel__actions">
              <button
                type="button"
                className="icon-button place-panel__resize"
                aria-label={
                  sheetSize === "half" ? t("placePanel.expandList") : t("placePanel.reduceList")
                }
                onClick={() => setSheetSize((size) => (size === "half" ? "full" : "half"))}
              >
                {sheetSize === "half" ? (
                  <Maximize2 aria-hidden={true} size={19} />
                ) : (
                  <Minimize2 aria-hidden={true} size={19} />
                )}
              </button>
              <button
                type="button"
                className="icon-button place-panel__close"
                aria-label={t("placePanel.closeList")}
                onClick={closePanel}
              >
                <X aria-hidden={true} size={20} />
              </button>
            </div>
          </div>

          {panelMode === "list" ? (
            <div className="place-panel__list-content">
              <label className="search-field" htmlFor="place-search">
                <span>{t("placePanel.searchLabel")}</span>
                <span className="search-field__control">
                  <Search aria-hidden={true} size={18} />
                  <input
                    id="place-search"
                    type="search"
                    ref={searchInputRef}
                    value={searchQuery}
                    placeholder={t("placePanel.searchPlaceholder")}
                    onChange={(event) => setSearchQuery(event.currentTarget.value)}
                  />
                </span>
              </label>
              <p className="place-results-count" role="status" aria-live="polite">
                {t("placePanel.resultCount", { count: filteredPlaces.length })}
              </p>
              {filteredPlaces.length ? (
                <ul className="sample-place-list">
                  {filteredPlaces.map((place) => (
                    <li key={place.id}>
                      <button type="button" onClick={() => selectPlace(place.id)}>
                        <span className={`sample-list-marker sample-list-marker--${place.status}`}>
                          <StatusIndicator status={place.status} />
                        </span>
                        <span className="sample-place-list__copy">
                          <strong>{t(place.nameKey)}</strong>
                          <span>{t(place.regionKey)}</span>
                        </span>
                        <span className="sample-badge">{t("sample.badge")}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="panel-empty-state">
                  <MapPinned aria-hidden={true} size={30} />
                  <p className="panel-empty-state__title">
                    {normalizedQuery ? t("placePanel.noSearchResults") : t("placePanel.noPlaces")}
                  </p>
                  {normalizedQuery ? null : <p>{t("placePanel.noPlacesBody")}</p>}
                </div>
              )}
            </div>
          ) : selectedPlace ? (
            <SamplePlaceDetails place={selectedPlace} />
          ) : null}
        </aside>
      ) : null}
    </div>
  );
}
