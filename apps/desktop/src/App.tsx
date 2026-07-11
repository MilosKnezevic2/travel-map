import {
  CheckCircle2,
  Earth,
  House,
  Images,
  Languages,
  ListFilter,
  MapPinned,
  Maximize2,
  Minimize2,
  MoonStar,
  Search,
  Settings2,
  ShieldCheck,
  Star,
  SunMedium,
  X,
} from "lucide-react";
import { type ChangeEvent, type ComponentType, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { type SupportedLocale, supportedLocales } from "@/i18n";
import { useTheme } from "@/theme/useTheme";
import "./App.css";

type AppSection = "home" | "globe" | "trips" | "gallery" | "settings";

type NavigationItem = {
  icon: ComponentType<{ "aria-hidden"?: boolean; size?: number; strokeWidth?: number }>;
  id: AppSection;
};

const navigationItems: NavigationItem[] = [
  { id: "home", icon: House },
  { id: "globe", icon: Earth },
  { id: "trips", icon: MapPinned },
  { id: "gallery", icon: Images },
  { id: "settings", icon: Settings2 },
];

const localeStorageKey = "travel-map-locale";

function GlobeWorkspace() {
  const { t } = useTranslation();
  const [isPlaceListOpen, setIsPlaceListOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sheetSize, setSheetSize] = useState<"full" | "half">("half");
  const listTriggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isPlaceListOpen) {
      return;
    }

    searchInputRef.current?.focus();

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") {
        return;
      }

      listTriggerRef.current?.focus();
      setIsPlaceListOpen(false);
    }

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [isPlaceListOpen]);

  function closePlaceList() {
    listTriggerRef.current?.focus();
    setIsPlaceListOpen(false);
  }

  function togglePlaceList() {
    if (isPlaceListOpen) {
      setIsPlaceListOpen(false);
      return;
    }

    setSheetSize("half");
    setIsPlaceListOpen(true);
  }

  return (
    <div className={`globe-workspace${isPlaceListOpen ? " globe-workspace--panel-open" : ""}`}>
      <section className="globe-stage" aria-labelledby="globe-stage-title">
        <div className="globe-stage__header">
          <div>
            <p className="eyebrow">{t("globe.eyebrow")}</p>
            <h2 id="globe-stage-title">{t("globe.title")}</h2>
          </div>
          <button
            type="button"
            className="button button--secondary"
            aria-expanded={isPlaceListOpen}
            aria-controls="places-panel"
            ref={listTriggerRef}
            onClick={togglePlaceList}
          >
            <ListFilter aria-hidden={true} size={18} />
            <span>{t("globe.actions.showPlaces")}</span>
          </button>
        </div>

        <div className="globe-visual-region">
          <div className="globe-orbit" role="img" aria-label={t("globe.visualLabel")}>
            <div className="globe-sphere">
              <span className="globe-line globe-line--latitude globe-line--latitude-top" />
              <span className="globe-line globe-line--latitude globe-line--latitude-middle" />
              <span className="globe-line globe-line--latitude globe-line--latitude-bottom" />
              <span className="globe-line globe-line--longitude globe-line--longitude-left" />
              <span className="globe-line globe-line--longitude globe-line--longitude-right" />
            </div>
          </div>

          <div className="globe-empty-state">
            <p className="globe-empty-state__title">{t("globe.empty.title")}</p>
            <p>{t("globe.empty.body")}</p>
          </div>
        </div>

        <fieldset className="globe-legend">
          <legend className="visually-hidden">{t("status.legendLabel")}</legend>
          <div className="status-chip status-chip--visited">
            <CheckCircle2 aria-hidden={true} size={16} />
            <span>{t("status.visited")}</span>
            <strong className="status-chip__count">0</strong>
          </div>
          <div className="status-chip status-chip--planned">
            <span className="status-diamond" aria-hidden={true} />
            <span>{t("status.planned")}</span>
            <strong className="status-chip__count">0</strong>
          </div>
          <div className="status-chip status-chip--wishlist">
            <Star aria-hidden={true} size={16} />
            <span>{t("status.wishlist")}</span>
            <strong className="status-chip__count">0</strong>
          </div>
        </fieldset>
      </section>

      {isPlaceListOpen ? (
        <aside
          className="place-panel place-panel--list-open"
          id="places-panel"
          aria-labelledby="place-panel-title"
          data-sheet-size={sheetSize}
        >
          <div className="place-panel__header">
            <div>
              <p className="eyebrow">{t("placePanel.eyebrow")}</p>
              <h2 id="place-panel-title">{t("placePanel.listTitle")}</h2>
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
                onClick={closePlaceList}
              >
                <X aria-hidden={true} size={20} />
              </button>
            </div>
          </div>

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
            <div className="panel-empty-state" role="status" aria-live="polite">
              <MapPinned aria-hidden={true} size={30} />
              <p className="panel-empty-state__title">
                {searchQuery.trim() ? t("placePanel.noSearchResults") : t("placePanel.noPlaces")}
              </p>
              {searchQuery.trim() ? null : <p>{t("placePanel.noPlacesBody")}</p>}
            </div>
          </div>
        </aside>
      ) : null}
    </div>
  );
}

type EmptySectionProps = {
  onOpenGlobe: () => void;
  section: Exclude<AppSection, "globe">;
};

function EmptySection({ onOpenGlobe, section }: EmptySectionProps) {
  const { t } = useTranslation();
  const item = navigationItems.find((candidate) => candidate.id === section);
  const Icon = item?.icon ?? House;

  return (
    <section className="section-empty" aria-labelledby={`${section}-empty-title`}>
      <div className="section-empty__icon" aria-hidden={true}>
        <Icon size={28} />
      </div>
      <p className="eyebrow">{t(`sections.${section}.eyebrow`)}</p>
      <h2 id={`${section}-empty-title`}>{t(`sections.${section}.title`)}</h2>
      <p>{t(`sections.${section}.body`)}</p>
      {section === "home" ? (
        <button type="button" className="button button--primary" onClick={onOpenGlobe}>
          <Earth aria-hidden={true} size={18} />
          {t("sections.home.openGlobe")}
        </button>
      ) : null}
    </section>
  );
}

function App() {
  const { i18n, t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const [activeSection, setActiveSection] = useState<AppSection>("globe");
  const mainRef = useRef<HTMLElement>(null);
  const isFirstSectionRender = useRef(true);

  const currentLocale = supportedLocales.includes(i18n.resolvedLanguage as SupportedLocale)
    ? (i18n.resolvedLanguage as SupportedLocale)
    : "en";

  useEffect(() => {
    document.documentElement.lang = currentLocale;
    document.title = `${t(`navigation.${activeSection}`)} · ${t("app.name")}`;
  }, [activeSection, currentLocale, t]);

  useEffect(() => {
    if (isFirstSectionRender.current) {
      isFirstSectionRender.current = false;
      return;
    }

    mainRef.current?.focus();
  }, [activeSection]);

  function changeSection(section: AppSection) {
    setActiveSection(section);
  }

  function changeLocale(event: ChangeEvent<HTMLSelectElement>) {
    const locale = event.currentTarget.value as SupportedLocale;
    if (!supportedLocales.includes(locale)) {
      return;
    }

    try {
      window.localStorage.setItem(localeStorageKey, locale);
    } catch {
      // Locale still changes for this session if local storage is unavailable.
    }
    void i18n.changeLanguage(locale);
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t("accessibility.skipToContent")}
      </a>

      <div className="app-shell">
        <aside className="primary-rail">
          <div className="brand">
            <span className="brand__mark" aria-hidden={true}>
              <Earth size={24} strokeWidth={1.8} />
            </span>
            <span className="brand__name">{t("app.name")}</span>
          </div>

          <nav className="primary-navigation" aria-label={t("navigation.primaryLabel")}>
            <ul>
              {navigationItems.map(({ icon: Icon, id }) => (
                <li key={id}>
                  <button
                    type="button"
                    className="navigation-item"
                    aria-current={activeSection === id ? "page" : undefined}
                    onClick={() => changeSection(id)}
                  >
                    <Icon aria-hidden={true} size={21} strokeWidth={1.9} />
                    <span>{t(`navigation.${id}`)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <header className="app-header">
          <div className="app-header__title">
            <p>{t("app.tagline")}</p>
            <h1>{t(`navigation.${activeSection}`)}</h1>
          </div>

          <div className="app-header__actions">
            <div className="privacy-status">
              <ShieldCheck aria-hidden={true} size={17} />
              <span>{t("privacy.local")}</span>
            </div>

            <label className="locale-control" htmlFor="app-language">
              <Languages aria-hidden={true} size={18} />
              <span>{t("controls.language")}</span>
              <select
                id="app-language"
                value={currentLocale}
                aria-label={t("controls.language")}
                onChange={changeLocale}
              >
                <option value="en">{t("controls.languages.en")}</option>
                <option value="de">{t("controls.languages.de")}</option>
                <option value="sr-Latn">{t("controls.languages.srLatn")}</option>
              </select>
            </label>

            <button
              type="button"
              className="theme-control"
              aria-label={
                theme === "light"
                  ? t("controls.theme.switchToDark")
                  : t("controls.theme.switchToLight")
              }
              onClick={toggleTheme}
            >
              {theme === "light" ? (
                <MoonStar aria-hidden={true} size={19} />
              ) : (
                <SunMedium aria-hidden={true} size={19} />
              )}
              <span>
                {theme === "light" ? t("controls.theme.dark") : t("controls.theme.light")}
              </span>
            </button>
          </div>
        </header>

        <main id="main-content" className="main-content" tabIndex={-1} ref={mainRef}>
          {activeSection === "globe" ? (
            <GlobeWorkspace />
          ) : (
            <EmptySection section={activeSection} onOpenGlobe={() => changeSection("globe")} />
          )}
        </main>
      </div>
    </>
  );
}

export default App;
