import {
  Earth,
  House,
  Images,
  Languages,
  MapPinned,
  MoonStar,
  Settings2,
  ShieldCheck,
  SunMedium,
} from "lucide-react";
import { type ChangeEvent, type ComponentType, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GlobeWorkspace } from "@/features/globe/GlobeWorkspace";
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
            <GlobeWorkspace theme={theme} />
          ) : (
            <EmptySection section={activeSection} onOpenGlobe={() => changeSection("globe")} />
          )}
        </main>
      </div>
    </>
  );
}

export default App;
