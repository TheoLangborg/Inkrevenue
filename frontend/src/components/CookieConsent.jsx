import { useEffect, useRef, useState } from "react";
import { useLegalConsent } from "../contexts/LegalConsentContext";
import { useT } from "../i18n/LanguageContext";
import { META_PIXEL_ID, readConsent, saveConsent } from "../utils/marketingConsent";
import { loadMetaPixel, revokeMetaPixel, trackMetaPageView } from "../utils/metaPixel";

const OPEN_EVENT = "inkrevenue:cookie-settings";

/** Sidfotens "Cookies": öppnar rutan igen, så att valet går att ändra. */
export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/**
 * Rutan om Metas pixel, och pixelns sidvisningar när besökaren godkänt.
 *
 * `active` = rutten är en av Ink Revenues egna sidor för studioägare
 * (`metaPixel` i AppShell). Där visas rutan tills besökaren valt. Från
 * sidfoten går den att öppna på alla sidor, men pixeln laddas ändå bara på
 * de egna sidorna.
 *
 * Valet läses först efter mount, så prerenderingen får aldrig med rutan.
 */
export function CookieConsent({ active, routeKey }) {
  const t = useT();
  const { openLegalDocument } = useLegalConsent();
  // undefined = inte läst än; null = inget val gjort.
  const [consent, setConsent] = useState(undefined);
  const [reopened, setReopened] = useState(false);
  const lastPageView = useRef("");

  useEffect(() => {
    setConsent(readConsent());

    const handleOpen = () => setReopened(true);
    window.addEventListener(OPEN_EVENT, handleOpen);
    return () => window.removeEventListener(OPEN_EVENT, handleOpen);
  }, []);

  useEffect(() => {
    if (!META_PIXEL_ID || !active || consent !== "granted") return;

    loadMetaPixel();
    // StrictMode kör effekten två gånger i utvecklingsläget.
    if (lastPageView.current === routeKey) return;
    lastPageView.current = routeKey;
    trackMetaPageView();
  }, [active, consent, routeKey]);

  if (!META_PIXEL_ID || consent === undefined) return null;
  if (!reopened && (!active || consent !== null)) return null;

  const choose = (choice) => {
    saveConsent(choice);
    if (choice === "denied") revokeMetaPixel();
    setConsent(choice);
    setReopened(false);
  };

  return (
    <section className="cookie-consent" aria-label={t("cookieConsent.label")}>
      <p className="cookie-consent__text">
        {t("cookieConsent.text")}{" "}
        <button
          type="button"
          className="cookie-consent__link"
          onClick={() => openLegalDocument("privacy")}
        >
          {t("cookieConsent.readMore")}
        </button>
      </p>
      {/* Lika stora och likadana: att neka ska vara lika lätt som att godkänna. */}
      <div className="cookie-consent__actions">
        <button type="button" className="cookie-consent__button" onClick={() => choose("denied")}>
          {t("cookieConsent.decline")}
        </button>
        <button type="button" className="cookie-consent__button" onClick={() => choose("granted")}>
          {t("cookieConsent.accept")}
        </button>
      </div>
    </section>
  );
}
